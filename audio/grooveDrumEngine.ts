export interface GrooveBassStep {
  step: number; // 0..15 (16th-note slot within a 4/4 bar)
  midi: number; // Target bass MIDI pitch (for ghost notes, used as reference pitch)
  durationSteps: number; // Length in 16th-note steps (1=staccato 16th, 2=8th, 4=quarter, etc.)
  kind: 'note' | 'staccato' | 'ghost';
  accent?: boolean;
}

export interface GrooveDrumPattern {
  kick: number[]; // 0..15
  snare: number[]; // 0..15
  hihat: number[]; // 0..15
  openHat?: number[]; // 0..15
}

export interface ScheduledStepEvent {
  barIndex: number; // -1 during count-in, 0..(bars-1) during main groove
  stepInBar: number; // 0..15
  absoluteStep: number; // 0..totalSteps-1 (main groove only, -1 for count-in)
  scheduledPerfMs: number; // performance.now() timestamp when this step sounds
  isCountIn: boolean;
  isDropoutBar: boolean;
}

export interface GrooveEngineOptions {
  bpm: number;
  bars: number;
  swing: number; // 0 = straight, 0.33 = triplet shuffle
  drumPattern: GrooveDrumPattern;
  bassSteps: GrooveBassStep[];
  dropoutBar?: number; // 0-based bar index where drums drop out (e.g. 2 = Bar 3)
  playGuideBass: boolean;
  includeCountIn: boolean;
  loop?: boolean;
  drumVolume?: number;
  guideBassVolume?: number;
  onStepScheduled?: (ev: ScheduledStepEvent) => void;
  onStepVisual?: (ev: ScheduledStepEvent) => void;
  onComplete?: () => void;
}

export class GrooveDrumEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private drumGain: GainNode | null = null;
  private bassGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private schedulerTimer: number | null = null;
  private visualTimers: number[] = [];
  private activeNodes: Set<AudioScheduledSourceNode> = new Set();
  private isRunning = false;
  private sessionToken = 0;

  private options: GrooveEngineOptions | null = null;
  private nextStepTime = 0;
  private currentBar = -1;
  private currentStepInBar = 0;

  private ensureContext(): AudioContext {
    if (!this.ctx || this.ctx.state === 'closed') {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AudioCtx();

      const compressor = this.ctx.createDynamicsCompressor();
      compressor.threshold.value = -14;
      compressor.knee.value = 18;
      compressor.ratio.value = 4;
      compressor.attack.value = 0.003;
      compressor.release.value = 0.14;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.85;

      this.drumGain = this.ctx.createGain();
      this.drumGain.gain.value = 0.72;

      this.bassGain = this.ctx.createGain();
      this.bassGain.gain.value = 0.55;

      this.drumGain.connect(compressor);
      this.bassGain.connect(compressor);
      compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.noiseBuffer = this.createNoiseBuffer(this.ctx, 0.45);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext, seconds: number): AudioBuffer {
    const length = Math.max(1, Math.floor(ctx.sampleRate * seconds));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private track(node: AudioScheduledSourceNode) {
    this.activeNodes.add(node);
    node.onended = () => {
      this.activeNodes.delete(node);
    };
  }

  public setDrumVolume(vol: number) {
    const clamped = Math.max(0, Math.min(1, vol));
    if (this.options) this.options.drumVolume = clamped;
    if (this.drumGain && this.ctx) {
      this.drumGain.gain.setTargetAtTime(clamped, this.ctx.currentTime, 0.03);
    }
  }

  public setGuideBassVolume(vol: number) {
    const clamped = Math.max(0, Math.min(1, vol));
    if (this.options) this.options.guideBassVolume = clamped;
    if (this.bassGain && this.ctx) {
      this.bassGain.gain.setTargetAtTime(clamped, this.ctx.currentTime, 0.03);
    }
  }

  public setPlayGuideBass(enabled: boolean) {
    if (this.options) {
      this.options.playGuideBass = enabled;
    }
  }

  public setBpm(bpm: number) {
    if (this.options) {
      this.options.bpm = Math.max(52, Math.min(155, bpm));
    }
  }

  // Synthesized Kick Drum
  private playKick(time: number, accent = 1.0) {
    if (!this.ctx || !this.drumGain) return;
    const ctx = this.ctx;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, time);
    osc.frequency.exponentialRampToValueAtTime(48, time + 0.075);
    osc.frequency.exponentialRampToValueAtTime(38, time + 0.22);

    const clickOsc = ctx.createOscillator();
    clickOsc.type = 'triangle';
    clickOsc.frequency.setValueAtTime(900, time);
    clickOsc.frequency.exponentialRampToValueAtTime(140, time + 0.02);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.001, time);
    env.gain.linearRampToValueAtTime(0.95 * accent, time + 0.004);
    env.gain.exponentialRampToValueAtTime(0.001, time + 0.24);

    const clickEnv = ctx.createGain();
    clickEnv.gain.setValueAtTime(0.28 * accent, time);
    clickEnv.gain.exponentialRampToValueAtTime(0.001, time + 0.022);

    osc.connect(env);
    clickOsc.connect(clickEnv);
    env.connect(this.drumGain);
    clickEnv.connect(this.drumGain);

    this.track(osc);
    this.track(clickOsc);
    osc.start(time);
    clickOsc.start(time);
    osc.stop(time + 0.26);
    clickOsc.stop(time + 0.03);
  }

  // Synthesized Snare Drum
  private playSnare(time: number, accent = 1.0) {
    if (!this.ctx || !this.drumGain || !this.noiseBuffer) return;
    const ctx = this.ctx;

    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(1100, time);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2400, time);
    bp.Q.value = 0.7;

    const noiseEnv = ctx.createGain();
    noiseEnv.gain.setValueAtTime(0.001, time);
    noiseEnv.gain.linearRampToValueAtTime(0.55 * accent, time + 0.003);
    noiseEnv.gain.exponentialRampToValueAtTime(0.001, time + 0.16);

    noise.connect(hp);
    hp.connect(bp);
    bp.connect(noiseEnv);
    noiseEnv.connect(this.drumGain);

    // Snare shell body
    const body = ctx.createOscillator();
    body.type = 'triangle';
    body.frequency.setValueAtTime(215, time);
    body.frequency.exponentialRampToValueAtTime(135, time + 0.07);

    const bodyEnv = ctx.createGain();
    bodyEnv.gain.setValueAtTime(0.45 * accent, time);
    bodyEnv.gain.exponentialRampToValueAtTime(0.001, time + 0.09);

    body.connect(bodyEnv);
    bodyEnv.connect(this.drumGain);

    this.track(noise);
    this.track(body);
    noise.start(time);
    body.start(time);
    noise.stop(time + 0.18);
    body.stop(time + 0.1);
  }

  // Synthesized Closed / Open Hi-Hat
  private playHiHat(time: number, open: boolean, accent = 1.0) {
    if (!this.ctx || !this.drumGain || !this.noiseBuffer) return;
    const ctx = this.ctx;

    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(6800, time);

    const env = ctx.createGain();
    const dur = open ? 0.24 : 0.055;
    env.gain.setValueAtTime(0.001, time);
    env.gain.linearRampToValueAtTime((open ? 0.24 : 0.19) * accent, time + 0.002);
    env.gain.exponentialRampToValueAtTime(0.001, time + dur);

    noise.connect(hp);
    hp.connect(env);
    env.connect(this.drumGain);

    this.track(noise);
    noise.start(time);
    noise.stop(time + dur + 0.02);
  }

  // Count-in Woodblock / Rim Click
  public playCountInClick(time?: number, isDownbeat = false) {
    const ctx = this.ensureContext();
    const t = time ?? ctx.currentTime + 0.01;
    if (!this.drumGain) return;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(isDownbeat ? 1180 : 820, t);
    osc.frequency.exponentialRampToValueAtTime(isDownbeat ? 880 : 620, t + 0.035);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.001, t);
    env.gain.linearRampToValueAtTime(isDownbeat ? 0.55 : 0.36, t + 0.002);
    env.gain.exponentialRampToValueAtTime(0.001, t + 0.045);

    osc.connect(env);
    env.connect(this.drumGain);

    this.track(osc);
    osc.start(t);
    osc.stop(t + 0.055);
  }

  // Synthesized Electric Bass Guide Note (for Demo / Guide Bass toggle)
  private playGuideBass(step: GrooveBassStep, time: number, stepSec: number) {
    if (!this.ctx || !this.bassGain) return;
    const ctx = this.ctx;

    if (step.kind === 'ghost') {
      // Short muted percussive bass thump
      if (!this.noiseBuffer) return;
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(340, time);
      bp.Q.value = 1.8;

      const env = ctx.createGain();
      env.gain.setValueAtTime(0.001, time);
      env.gain.linearRampToValueAtTime(0.65, time + 0.004);
      env.gain.exponentialRampToValueAtTime(0.001, time + 0.055);

      noise.connect(bp);
      bp.connect(env);
      env.connect(this.bassGain);

      this.track(noise);
      noise.start(time);
      noise.stop(time + 0.065);
      return;
    }

    const freq = 440 * Math.pow(2, (step.midi - 69) / 12);
    const rawDur = step.durationSteps * stepSec;
    const noteDur = step.kind === 'staccato' ? Math.min(0.14, rawDur * 0.52) : Math.max(0.12, rawDur * 0.88);
    const accent = step.accent ? 1.15 : 0.92;

    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq, time);

    const body = ctx.createOscillator();
    body.type = 'triangle';
    body.frequency.setValueAtTime(freq, time);

    const harm = ctx.createOscillator();
    harm.type = 'sawtooth';
    harm.frequency.setValueAtTime(freq, time);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1100, time);
    filter.frequency.exponentialRampToValueAtTime(240, time + Math.min(0.28, noteDur));
    filter.Q.value = 1.2;

    const subGain = ctx.createGain();
    subGain.gain.value = 0.55;
    const bodyGain = ctx.createGain();
    bodyGain.gain.value = 0.4;
    const harmGain = ctx.createGain();
    harmGain.gain.value = 0.22;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.001, time);
    env.gain.linearRampToValueAtTime(0.72 * accent, time + 0.008);
    env.gain.setValueAtTime(0.58 * accent, time + Math.max(0.02, noteDur - 0.04));
    env.gain.exponentialRampToValueAtTime(0.001, time + noteDur + 0.03);

    sub.connect(subGain);
    body.connect(bodyGain);
    harm.connect(harmGain);
    subGain.connect(filter);
    bodyGain.connect(filter);
    harmGain.connect(filter);
    filter.connect(env);
    env.connect(this.bassGain);

    this.track(sub);
    this.track(body);
    this.track(harm);

    sub.start(time);
    body.start(time);
    harm.start(time);
    sub.stop(time + noteDur + 0.05);
    body.stop(time + noteDur + 0.05);
    harm.stop(time + noteDur + 0.05);
  }

  private getStepDurationSec(stepInBar: number, bpm: number, swing: number): number {
    const base16th = 60 / bpm / 4;
    if (swing <= 0) return base16th;
    // Apply triplet-style swing on 8th-note pairs (steps 0-1 vs 2-3, 4-5 vs 6-7, etc.)
    // Pair of 16ths (slots 0,1) takes slightly longer, offbeat 8th (slots 2,3) slightly shorter
    const posInBeat = stepInBar % 4;
    if (posInBeat === 0 || posInBeat === 1) {
      return base16th * (1 + swing * 0.5);
    }
    return base16th * (1 - swing * 0.5);
  }

  public start(options: GrooveEngineOptions) {
    this.stop();
    const ctx = this.ensureContext();
    this.options = { ...options };
    this.isRunning = true;
    this.sessionToken += 1;
    const token = this.sessionToken;

    if (this.drumGain) {
      this.drumGain.gain.setValueAtTime(options.drumVolume ?? 0.72, ctx.currentTime);
    }
    if (this.bassGain) {
      this.bassGain.gain.setValueAtTime(options.guideBassVolume ?? 0.55, ctx.currentTime);
    }

    this.currentBar = options.includeCountIn ? -1 : 0;
    this.currentStepInBar = 0;
    this.nextStepTime = ctx.currentTime + 0.12;

    const scheduleAheadSec = 0.11;

    const tick = () => {
      if (!this.isRunning || this.sessionToken !== token || !this.ctx || !this.options) return;

      while (this.nextStepTime < this.ctx.currentTime + scheduleAheadSec) {
        if (!this.isRunning || this.sessionToken !== token) return;

        const opts = this.options;
        const barIdx = this.currentBar;
        const stepIdx = this.currentStepInBar;
        const isCountIn = barIdx < 0;
        const isDropoutBar = !isCountIn && opts.dropoutBar !== undefined && barIdx % 4 === opts.dropoutBar;

        const scheduledTime = this.nextStepTime;
        const delayFromNowSec = Math.max(0, scheduledTime - this.ctx.currentTime);
        const scheduledPerfMs = performance.now() + delayFromNowSec * 1000;
        const stepSec = this.getStepDurationSec(stepIdx, opts.bpm, opts.swing);

        if (isCountIn) {
          // 4-beat woodblock count-in (steps 0, 4, 8, 12)
          if (stepIdx % 4 === 0) {
            this.playCountInClick(scheduledTime, stepIdx === 0);
          }
        } else {
          // Drums (silent during dropout bar, except bar 0 beat 1 return punch)
          if (!isDropoutBar) {
            if (opts.drumPattern.kick.includes(stepIdx)) {
              this.playKick(scheduledTime, stepIdx === 0 ? 1.05 : 0.92);
            }
            if (opts.drumPattern.snare.includes(stepIdx)) {
              this.playSnare(scheduledTime, 0.95);
            }
            if (opts.drumPattern.openHat?.includes(stepIdx)) {
              this.playHiHat(scheduledTime, true, 0.95);
            } else if (opts.drumPattern.hihat.includes(stepIdx)) {
              this.playHiHat(scheduledTime, false, stepIdx % 4 === 0 ? 1.0 : 0.72);
            }
          }

          // Optional synthesized bass guide
          if (opts.playGuideBass) {
            const bassNote = opts.bassSteps.find((b) => b.step === stepIdx);
            if (bassNote) {
              this.playGuideBass(bassNote, scheduledTime, stepSec);
            }
          }
        }

        const event: ScheduledStepEvent = {
          barIndex: barIdx,
          stepInBar: stepIdx,
          absoluteStep: isCountIn ? -1 : barIdx * 16 + stepIdx,
          scheduledPerfMs,
          isCountIn,
          isDropoutBar,
        };

        opts.onStepScheduled?.(event);

        const visualTimerId = window.setTimeout(() => {
          if (this.isRunning && this.sessionToken === token) {
            opts.onStepVisual?.(event);
          }
        }, Math.round(delayFromNowSec * 1000));
        this.visualTimers.push(visualTimerId);

        // Advance step
        this.nextStepTime += stepSec;
        this.currentStepInBar += 1;

        if (this.currentStepInBar >= 16) {
          this.currentStepInBar = 0;
          this.currentBar += 1;

          if (this.currentBar >= opts.bars) {
            if (opts.loop) {
              this.currentBar = 0;
            } else {
              // Schedule completion slightly after the final step finishes
              const finishDelayMs = Math.max(
                180,
                Math.round((this.nextStepTime - this.ctx.currentTime + 0.16) * 1000)
              );
              this.isRunning = false;
              const endTimer = window.setTimeout(() => {
                if (this.sessionToken === token) {
                  opts.onComplete?.();
                }
              }, finishDelayMs);
              this.visualTimers.push(endTimer);
              return;
            }
          }
        }
      }
    };

    tick();
    this.schedulerTimer = window.setInterval(tick, 25);
  }

  // Simple 4-beat pulse for quick latency calibration
  public startCalibrationLoop(bpm: number, onBeatScheduled: (beatIdx: number, scheduledPerfMs: number) => void) {
    this.stop();
    const ctx = this.ensureContext();
    this.isRunning = true;
    this.sessionToken += 1;
    const token = this.sessionToken;

    if (this.drumGain) {
      this.drumGain.gain.setValueAtTime(0.8, ctx.currentTime);
    }

    let beatIndex = 0;
    let nextBeatTime = ctx.currentTime + 0.15;
    const beatSec = 60 / bpm;

    const tick = () => {
      if (!this.isRunning || this.sessionToken !== token || !this.ctx) return;
      while (nextBeatTime < this.ctx.currentTime + 0.12) {
        const isOne = beatIndex % 4 === 0;
        this.playCountInClick(nextBeatTime, isOne);
        const delaySec = Math.max(0, nextBeatTime - this.ctx.currentTime);
        const perfMs = performance.now() + delaySec * 1000;
        onBeatScheduled(beatIndex, perfMs);
        beatIndex += 1;
        nextBeatTime += beatSec;
      }
    };

    tick();
    this.schedulerTimer = window.setInterval(tick, 25);
  }

  public stop() {
    this.isRunning = false;
    this.sessionToken += 1;

    if (this.schedulerTimer !== null) {
      clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }

    this.visualTimers.forEach((id) => clearTimeout(id));
    this.visualTimers = [];

    this.activeNodes.forEach((node) => {
      try {
        node.stop();
        node.disconnect();
      } catch {
        // Ignore already stopped nodes
      }
    });
    this.activeNodes.clear();
  }

  public dispose() {
    this.stop();
    if (this.ctx && this.ctx.state !== 'closed') {
      try {
        this.ctx.close();
      } catch {
        // Ignore
      }
    }
    this.ctx = null;
    this.masterGain = null;
    this.drumGain = null;
    this.bassGain = null;
    this.noiseBuffer = null;
  }
}
