import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Box,
  Typography,
  Button,
  Container,
  Paper,
  Stack,
  IconButton,
  Chip,
  Alert,
  Collapse,
  Divider,
  Tooltip,
  useTheme,
  alpha,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import StopIcon from '@mui/icons-material/Stop';
import ReplayIcon from '@mui/icons-material/Replay';
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import VolumeOffIcon from '@mui/icons-material/VolumeOff';
import TuneIcon from '@mui/icons-material/Tune';
import RemoveIcon from '@mui/icons-material/Remove';
import AddIcon from '@mui/icons-material/Add';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import GraphicEqIcon from '@mui/icons-material/GraphicEq';
import MicIcon from '@mui/icons-material/Mic';
import HearingIcon from '@mui/icons-material/Hearing';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

import { useStore } from '../state/store';
import { AudioEngine, AudioStats } from '../audio/audioEngine';
import {
  GrooveDrumEngine,
  GrooveBassStep,
  ScheduledStepEvent,
} from '../audio/grooveDrumEngine';
import { GrooveTaskConfig } from '../data/grooveProgram';
import { NOTE_NAMES } from '../data/fretboard';
import {
  translateNoteName,
  translateTextWithNotes,
  validateNote,
  getBassPositionsForSequence,
} from '../audio/noteUtils';
import { translations } from '../localization/translations';
import VuMeter from './VuMeter';
import ScoreSummary from './ScoreSummary';

export interface GrooveSessionRunnerProps {
  day: number;
  title: string;
  description: string;
  grooveConfig: GrooveTaskConfig;
  programId: string;
  onFinish: () => void;
  onReplay?: () => void;
  onNext?: { label: string; action: () => void };
}

type HitStatus = 'pending' | 'perfect' | 'good' | 'missed';

interface TargetEvent {
  id: number;
  barIndex: number;
  stepInBar: number;
  absoluteStep: number;
  bassStep: GrooveBassStep;
  scheduledPerfMs: number;
  status: HitStatus;
  deltaMs?: number;
}

interface PocketFeedback {
  deltaMs: number;
  status: 'perfect' | 'early' | 'late' | 'ghost';
  noteLabel: string;
  id: number;
}

const STEP_LABELS = ['1', 'e', '&', 'a', '2', 'e', '&', 'a', '3', 'e', '&', 'a', '4', 'e', '&', 'a'];
const STRING_NAMES_4 = ['G', 'D', 'A', 'E'];
const STRING_NAMES_5 = ['G', 'D', 'A', 'E', 'B'];

const PERFECT_WINDOW_MS = 58;
const GOOD_WINDOW_MS = 130;

const GrooveSessionRunner: React.FC<GrooveSessionRunnerProps> = ({
  day,
  title,
  description,
  grooveConfig,
  programId,
  onFinish,
  onReplay,
  onNext,
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === 'dark';
  const { settings, updateSettings, addSessionResult } = useStore();
  const lang = settings.language;
  const tAll = translations[lang];
  const tg = tAll.groove;

  // Session phase: briefing -> active -> finished
  const [phase, setPhase] = useState<'briefing' | 'active' | 'finished'>('briefing');
  const [bpm, setBpm] = useState<number>(grooveConfig.bpm);
  const [guideBassLive, setGuideBassLive] = useState<boolean>(false);
  const [isDemoPlaying, setIsDemoPlaying] = useState<boolean>(false);
  const [showTip, setShowTip] = useState<boolean>(false);
  const [showCalibration, setShowCalibration] = useState<boolean>(false);

  // Calibration state
  const [isCalibrating, setIsCalibrating] = useState<boolean>(false);
  const [calSamples, setCalSamples] = useState<number[]>([]);
  const [calStatus, setCalStatus] = useState<string>('');

  // Live playback & visual state
  const [activeStepInBar, setActiveStepInBar] = useState<number>(-1);
  const [activeBarIndex, setActiveBarIndex] = useState<number>(-1);
  const [isCountIn, setIsCountIn] = useState<boolean>(false);
  const [isDropoutBar, setIsDropoutBar] = useState<boolean>(false);
  const [stepStatuses, setStepStatuses] = useState<Record<number, HitStatus>>({});
  const [lastFeedback, setLastFeedback] = useState<PocketFeedback | null>(null);
  const [liveStats, setLiveStats] = useState({
    perfect: 0,
    good: 0,
    missed: 0,
    streak: 0,
    avgOffsetMs: 0,
  });

  // Mic & Audio feedback
  const [rms, setRms] = useState<number>(0);
  const [detectedNoteLabel, setDetectedNoteLabel] = useState<string>('');
  const [micError, setMicError] = useState<string | null>(null);

  // Final result
  const [sessionResult, setSessionResult] = useState<any>(null);
  const [pocketBreakdown, setPocketBreakdown] = useState<{
    perfect: number;
    good: number;
    missed: number;
    avgOffsetMs: number;
  } | null>(null);

  // Refs for audio engines and zero-lag processing
  const drumEngineRef = useRef<GrooveDrumEngine | null>(null);
  const audioEngineRef = useRef<AudioEngine | null>(null);
  const targetsRef = useRef<TargetEvent[]>([]);
  const nextTargetIdRef = useRef<number>(1);
  const lastOnsetPerfRef = useRef<number>(0);
  const lastMatchedPerfRef = useRef<number>(0);
  const lastMatchedMidiRef = useRef<number>(-1);
  const feedbackCounterRef = useRef<number>(0);
  const streakRef = useRef<number>(0);
  const phaseRef = useRef<'briefing' | 'active' | 'finished'>('briefing');
  const settingsRef = useRef(settings);
  const bpmRef = useRef(bpm);

  // Calibration refs
  const calBeatsRef = useRef<number[]>([]);
  const calOffsetsRef = useRef<number[]>([]);
  const isCalibratingRef = useRef<boolean>(false);

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  useEffect(() => {
    bpmRef.current = bpm;
    drumEngineRef.current?.setBpm(bpm);
  }, [bpm]);

  useEffect(() => {
    if (phase === 'active') {
      drumEngineRef.current?.setPlayGuideBass(guideBassLive);
    }
  }, [guideBassLive, phase]);

  // Reset when exercise changes
  useEffect(() => {
    setBpm(grooveConfig.bpm);
    setPhase('briefing');
    setIsDemoPlaying(false);
    setActiveStepInBar(-1);
    setActiveBarIndex(-1);
    setIsCountIn(false);
    setIsDropoutBar(false);
    setStepStatuses({});
    setLastFeedback(null);
    setSessionResult(null);
    setPocketBreakdown(null);
    setMicError(null);
  }, [day, grooveConfig]);

  // Compute readable bass fret hints for each step
  const stepFretHints = useMemo(() => {
    const pitchedSteps = grooveConfig.bassSteps.filter((s) => s.kind !== 'ghost');
    const midis = pitchedSteps.map((s) => s.midi);
    const positions = getBassPositionsForSequence(midis, settings.isFiveString, false);
    const strNames = settings.isFiveString ? STRING_NAMES_5 : STRING_NAMES_4;
    const map: Record<number, string> = {};
    pitchedSteps.forEach((s, idx) => {
      const pos = positions[idx];
      if (pos) {
        const sName = translateNoteName(strNames[pos.stringIndex] || 'E', settings.noteNaming);
        map[s.step] = `${sName}${pos.fret}`;
      }
    });
    return map;
  }, [grooveConfig.bassSteps, settings.isFiveString, settings.noteNaming]);

  const bassStepBySlot = useMemo(() => {
    const map: Record<number, GrooveBassStep> = {};
    grooveConfig.bassSteps.forEach((s) => {
      map[s.step] = s;
    });
    return map;
  }, [grooveConfig.bassSteps]);

  const localizedTip = useMemo(() => {
    const raw =
      lang === 'fr'
        ? grooveConfig.focusTip_fr
        : lang === 'es'
        ? grooveConfig.focusTip_es
        : grooveConfig.focusTip;
    return translateTextWithNotes(raw, settings.noteNaming);
  }, [grooveConfig, lang, settings.noteNaming]);

  const stopAllAudio = useCallback(() => {
    drumEngineRef.current?.stop();
    audioEngineRef.current?.stop();
    audioEngineRef.current = null;
    setIsDemoPlaying(false);
    setIsCalibrating(false);
    isCalibratingRef.current = false;
  }, []);

  useEffect(() => {
    drumEngineRef.current = new GrooveDrumEngine();
    return () => {
      drumEngineRef.current?.dispose();
      drumEngineRef.current = null;
      audioEngineRef.current?.stop();
      audioEngineRef.current = null;
    };
  }, []);

  const updateLiveCounters = useCallback(() => {
    const targets = targetsRef.current;
    let perfect = 0;
    let good = 0;
    let missed = 0;
    let offsetSum = 0;
    let matchedCount = 0;

    for (const ev of targets) {
      if (ev.status === 'perfect') {
        perfect += 1;
        if (ev.deltaMs !== undefined) {
          offsetSum += Math.abs(ev.deltaMs);
          matchedCount += 1;
        }
      } else if (ev.status === 'good') {
        good += 1;
        if (ev.deltaMs !== undefined) {
          offsetSum += Math.abs(ev.deltaMs);
          matchedCount += 1;
        }
      } else if (ev.status === 'missed') {
        missed += 1;
      }
    }

    setLiveStats({
      perfect,
      good,
      missed,
      streak: streakRef.current,
      avgOffsetMs: matchedCount > 0 ? Math.round(offsetSum / matchedCount) : 0,
    });
  }, []);

  const handleAudioStats = useCallback(
    (stats: AudioStats) => {
      setRms(stats.rms);
      const currSettings = settingsRef.current;
      const nowPerf = performance.now();

      if (stats.pitch && stats.rms > currSettings.rmsThreshold) {
        setDetectedNoteLabel(translateNoteName(stats.pitch.noteName, currSettings.noteNaming));
      } else if (stats.rms < currSettings.rmsThreshold * 0.6) {
        setDetectedNoteLabel('');
      }

      // 1. Calibration Mode
      if (isCalibratingRef.current) {
        const isPluck =
          stats.rms > currSettings.rmsThreshold * 1.4 &&
          (stats.isOnset || (stats.rmsDerivative ?? 0) > 0.0025);
        if (isPluck && nowPerf - lastOnsetPerfRef.current > 260) {
          lastOnsetPerfRef.current = nowPerf;
          const beats = calBeatsRef.current;
          if (beats.length > 0) {
            let closestDelta = Infinity;
            for (const beatMs of beats) {
              const d = nowPerf - beatMs;
              if (Math.abs(d) < Math.abs(closestDelta)) {
                closestDelta = d;
              }
            }
            if (closestDelta > -80 && closestDelta < 260) {
              const clamped = Math.max(0, Math.min(180, Math.round(closestDelta)));
              calOffsetsRef.current = [...calOffsetsRef.current, clamped];
              setCalSamples([...calOffsetsRef.current]);
              if (calOffsetsRef.current.length >= 4) {
                const sorted = [...calOffsetsRef.current].sort((a, b) => a - b);
                const median = Math.round((sorted[1] + sorted[2]) / 2);
                updateSettings({ grooveLatencyMs: median });
                setCalStatus(`${tg.calibratedTo} ${median} ms`);
                isCalibratingRef.current = false;
                setIsCalibrating(false);
                drumEngineRef.current?.stop();
                audioEngineRef.current?.stop();
                audioEngineRef.current = null;
              }
            }
          }
        }
        return;
      }

      // 2. Live Groove Validation
      if (phaseRef.current !== 'active') return;

      const latencyMs = currSettings.grooveLatencyMs ?? 45;
      const adjustedNow = nowPerf - latencyMs;

      // Record fresh onset timestamp to keep pocket detection razor sharp even when YIN takes 1 buffer to lock low pitch
      if (
        stats.rms > currSettings.rmsThreshold &&
        (stats.isOnset || (stats.rmsDerivative ?? 0) > 0.0022)
      ) {
        lastOnsetPerfRef.current = nowPerf;
      }

      // Expire overdue pending targets as missed
      let changedStatus = false;
      for (const target of targetsRef.current) {
        if (
          target.status === 'pending' &&
          adjustedNow - target.scheduledPerfMs > GOOD_WINDOW_MS + 25
        ) {
          target.status = 'missed';
          streakRef.current = 0;
          changedStatus = true;
          setStepStatuses((prev) => ({ ...prev, [target.stepInBar]: 'missed' }));
        }
      }

      if (stats.rms <= currSettings.rmsThreshold) {
        if (changedStatus) updateLiveCounters();
        return;
      }

      // Determine candidate timing reference (use recent pluck onset if within 115ms)
      const hitPerf =
        nowPerf - lastOnsetPerfRef.current <= 115
          ? lastOnsetPerfRef.current - latencyMs
          : adjustedNow;

      // Find earliest pending target within timing window
      let candidate: TargetEvent | null = null;
      for (const target of targetsRef.current) {
        if (target.status !== 'pending') continue;
        const delta = hitPerf - target.scheduledPerfMs;
        if (delta >= -GOOD_WINDOW_MS && delta <= GOOD_WINDOW_MS) {
          candidate = target;
          break;
        }
      }

      if (!candidate) {
        if (changedStatus) updateLiveCounters();
        return;
      }

      const stepMs = (60 / bpmRef.current / 4) * 1000;
      const minRetriggerMs = Math.min(165, stepMs * 0.62);
      const isFreshAttack =
        stats.isOnset ||
        (stats.rmsDerivative ?? 0) > 0.0018 ||
        nowPerf - lastOnsetPerfRef.current <= 115;

      let isMatch = false;
      if (candidate.bassStep.kind === 'ghost') {
        // Ghost notes only require a percussive muted transient on time
        if (
          (isFreshAttack || stats.rms > currSettings.rmsThreshold * 1.45) &&
          nowPerf - lastMatchedPerfRef.current > Math.min(120, minRetriggerMs)
        ) {
          isMatch = true;
        }
      } else if (stats.pitch) {
        const pitchOk = validateNote(
          stats.pitch.midi,
          candidate.bassStep.midi,
          currSettings.strictOctave
        );
        if (pitchOk) {
          const samePitchAsLast =
            lastMatchedMidiRef.current !== -1 &&
            lastMatchedMidiRef.current % 12 === candidate.bassStep.midi % 12;
          const enoughGap = nowPerf - lastMatchedPerfRef.current >= minRetriggerMs;
          if (!samePitchAsLast || isFreshAttack || enoughGap) {
            isMatch = true;
          }
        }
      }

      if (isMatch) {
        const deltaMs = Math.round(hitPerf - candidate.scheduledPerfMs);
        const absDelta = Math.abs(deltaMs);
        const status: HitStatus = absDelta <= PERFECT_WINDOW_MS ? 'perfect' : 'good';
        candidate.status = status;
        candidate.deltaMs = deltaMs;
        lastMatchedPerfRef.current = nowPerf;
        lastMatchedMidiRef.current = candidate.bassStep.midi;
        streakRef.current += 1;

        const noteLabel =
          candidate.bassStep.kind === 'ghost'
            ? tg.ghostLabel
            : translateNoteName(NOTE_NAMES[candidate.bassStep.midi % 12], currSettings.noteNaming);

        feedbackCounterRef.current += 1;
        setLastFeedback({
          deltaMs,
          status:
            candidate.bassStep.kind === 'ghost' && status === 'perfect'
              ? 'ghost'
              : status === 'perfect'
              ? 'perfect'
              : deltaMs < 0
              ? 'early'
              : 'late',
          noteLabel,
          id: feedbackCounterRef.current,
        });

        setStepStatuses((prev) => ({ ...prev, [candidate!.stepInBar]: status }));
        changedStatus = true;
      }

      if (changedStatus) {
        updateLiveCounters();
      }
    },
    [tg.calibratedTo, tg.ghostLabel, updateLiveCounters, updateSettings]
  );

  // Toggle Hear the Groove Demo (Briefing)
  const toggleDemo = useCallback(() => {
    if (isDemoPlaying) {
      drumEngineRef.current?.stop();
      setIsDemoPlaying(false);
      setActiveStepInBar(-1);
      setActiveBarIndex(-1);
      setIsDropoutBar(false);
      return;
    }

    if (isCalibratingRef.current) {
      stopAllAudio();
    }

    setIsDemoPlaying(true);
    drumEngineRef.current?.start({
      bpm: bpmRef.current,
      bars: grooveConfig.bars,
      swing: grooveConfig.swing,
      drumPattern: grooveConfig.drumPattern,
      bassSteps: grooveConfig.bassSteps,
      dropoutBar: grooveConfig.dropoutBar,
      playGuideBass: true,
      includeCountIn: false,
      loop: true,
      drumVolume: 0.72,
      guideBassVolume: 0.62,
      onStepVisual: (ev: ScheduledStepEvent) => {
        setActiveStepInBar(ev.stepInBar);
        setActiveBarIndex(ev.barIndex);
        setIsDropoutBar(ev.isDropoutBar);
      },
    });
  }, [grooveConfig, isDemoPlaying, stopAllAudio]);

  // Quick Latency Calibration
  const toggleCalibration = useCallback(async () => {
    if (isCalibrating) {
      stopAllAudio();
      setCalStatus('');
      return;
    }

    stopAllAudio();
    setMicError(null);
    setCalSamples([]);
    setCalStatus(tg.calPrompt);
    calBeatsRef.current = [];
    calOffsetsRef.current = [];
    lastOnsetPerfRef.current = 0;

    try {
      const engine = new AudioEngine(handleAudioStats);
      await engine.start(settings.selectedMicId);
      audioEngineRef.current = engine;
      isCalibratingRef.current = true;
      setIsCalibrating(true);

      drumEngineRef.current?.startCalibrationLoop(90, (_beatIdx, perfMs) => {
        calBeatsRef.current = [...calBeatsRef.current.slice(-6), perfMs];
      });
    } catch (err: any) {
      setMicError(err.message || tAll.mic.denied);
      stopAllAudio();
    }
  }, [handleAudioStats, isCalibrating, settings.selectedMicId, stopAllAudio, tAll.mic.denied, tg.calPrompt]);

  // Finalize session when all bars complete
  const finalizeSession = useCallback(() => {
    drumEngineRef.current?.stop();
    audioEngineRef.current?.stop();
    audioEngineRef.current = null;

    const targets = targetsRef.current;
    let perfect = 0;
    let good = 0;
    let missed = 0;
    let offsetSum = 0;
    let matchedCount = 0;
    const failedNotesSet = new Set<string>();

    for (const ev of targets) {
      if (ev.status === 'pending') {
        ev.status = 'missed';
      }
      if (ev.status === 'perfect') {
        perfect += 1;
        if (ev.deltaMs !== undefined) {
          offsetSum += Math.abs(ev.deltaMs);
          matchedCount += 1;
        }
      } else if (ev.status === 'good') {
        good += 1;
        if (ev.deltaMs !== undefined) {
          offsetSum += Math.abs(ev.deltaMs);
          matchedCount += 1;
        }
      } else {
        missed += 1;
        if (ev.bassStep.kind !== 'ghost') {
          failedNotesSet.add(NOTE_NAMES[ev.bassStep.midi % 12]);
        }
      }
    }

    const total = Math.max(1, targets.length);
    const hits = perfect + good;
    const accuracy = (hits / total) * 100;
    const avgOffsetMs = matchedCount > 0 ? Math.round(offsetSum / matchedCount) : 0;
    const score = perfect * 100 + good * 70;
    const avgTimeSec = avgOffsetMs / 1000;

    const summary = {
      title,
      score,
      accuracy,
      avgTime: avgTimeSec,
      failedNotes: Array.from(failedNotesSet),
      day,
      programId,
    };

    addSessionResult({
      date: new Date().toISOString(),
      score,
      accuracy,
      avgTime: avgTimeSec,
      day,
      programId,
      wasBeginnerMode: false,
    });

    setPocketBreakdown({ perfect, good, missed, avgOffsetMs });
    setSessionResult(summary);
    setPhase('finished');
    phaseRef.current = 'finished';
  }, [addSessionResult, day, programId, title]);

  // Launch Live Groove Session
  const startSession = useCallback(async () => {
    stopAllAudio();
    setMicError(null);
    targetsRef.current = [];
    nextTargetIdRef.current = 1;
    streakRef.current = 0;
    lastOnsetPerfRef.current = 0;
    lastMatchedPerfRef.current = 0;
    lastMatchedMidiRef.current = -1;
    setStepStatuses({});
    setLastFeedback(null);
    setLiveStats({ perfect: 0, good: 0, missed: 0, streak: 0, avgOffsetMs: 0 });
    setActiveStepInBar(0);
    setActiveBarIndex(-1);
    setIsCountIn(true);
    setIsDropoutBar(false);

    try {
      const engine = new AudioEngine(handleAudioStats);
      await engine.start(settings.selectedMicId);
      audioEngineRef.current = engine;

      setPhase('active');
      phaseRef.current = 'active';

      drumEngineRef.current?.start({
        bpm: bpmRef.current,
        bars: grooveConfig.bars,
        swing: grooveConfig.swing,
        drumPattern: grooveConfig.drumPattern,
        bassSteps: grooveConfig.bassSteps,
        dropoutBar: grooveConfig.dropoutBar,
        playGuideBass: guideBassLive,
        includeCountIn: true,
        loop: false,
        drumVolume: 0.78,
        guideBassVolume: 0.45,
        onStepScheduled: (ev: ScheduledStepEvent) => {
          if (ev.isCountIn) return;
          const bassStep = grooveConfig.bassSteps.find((b) => b.step === ev.stepInBar);
          if (bassStep) {
            targetsRef.current.push({
              id: nextTargetIdRef.current++,
              barIndex: ev.barIndex,
              stepInBar: ev.stepInBar,
              absoluteStep: ev.absoluteStep,
              bassStep,
              scheduledPerfMs: ev.scheduledPerfMs,
              status: 'pending',
            });
          }
        },
        onStepVisual: (ev: ScheduledStepEvent) => {
          setActiveStepInBar(ev.stepInBar);
          setActiveBarIndex(ev.barIndex);
          setIsCountIn(ev.isCountIn);
          setIsDropoutBar(ev.isDropoutBar);
          if (!ev.isCountIn && ev.stepInBar === 0) {
            setStepStatuses({});
          }
        },
        onComplete: () => {
          finalizeSession();
        },
      });
    } catch (err: any) {
      setMicError(err.message || tAll.mic.denied);
      stopAllAudio();
      setPhase('briefing');
    }
  }, [
    finalizeSession,
    grooveConfig,
    guideBassLive,
    handleAudioStats,
    settings.selectedMicId,
    stopAllAudio,
    tAll.mic.denied,
  ]);

  const handleBack = () => {
    stopAllAudio();
    onFinish();
  };

  const handleAbortToBriefing = () => {
    stopAllAudio();
    setActiveStepInBar(-1);
    setActiveBarIndex(-1);
    setIsCountIn(false);
    setIsDropoutBar(false);
    setPhase('briefing');
  };

  const handleReplayInternal = () => {
    setSessionResult(null);
    setPocketBreakdown(null);
    setPhase('briefing');
    if (onReplay) onReplay();
  };

  const categoryLabel =
    tg.categories[grooveConfig.category] || grooveConfig.category;

  const phaseLabel = `${tg.phaseLabel} ${grooveConfig.phase}`;
  const feelText = grooveConfig.feelLabel === 'swing' ? tg.feelSwing : tg.feelStraight;
  const displayKey = translateNoteName(grooveConfig.keyLabel, settings.noteNaming);

  // Reusable 16-Step Bass + Drum Visual Grid
  const renderGrooveGrid = (isLive: boolean) => {
    return (
      <Box sx={{ width: '100%', overflowX: 'auto', pb: 0.5 }}>
        <Box sx={{ minWidth: 620 }}>
          {/* Beat ruler */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: '56px repeat(16, minmax(0, 1fr))',
              gap: 0.5,
              mb: 0.75,
              alignItems: 'center',
            }}
          >
            <Typography
              variant="caption"
              sx={{
                fontWeight: 700,
                fontSize: '0.68rem',
                color: 'text.secondary',
                textTransform: 'uppercase',
              }}
            >
              {tg.gridBeat}
            </Typography>
            {STEP_LABELS.map((lbl, idx) => {
              const isDownbeat = idx % 4 === 0;
              const isCurrent = activeStepInBar === idx && (isLive || isDemoPlaying);
              return (
                <Box
                  key={idx}
                  sx={{
                    textAlign: 'center',
                    py: 0.35,
                    borderRadius: 1,
                    fontFamily: '"JetBrains Mono", monospace',
                    fontSize: isDownbeat ? '0.78rem' : '0.68rem',
                    fontWeight: isDownbeat ? 900 : 600,
                    bgcolor: isCurrent
                      ? 'primary.main'
                      : isDownbeat
                      ? alpha(theme.palette.text.primary, isDark ? 0.08 : 0.06)
                      : 'transparent',
                    color: isCurrent
                      ? 'primary.contrastText'
                      : isDownbeat
                      ? 'text.primary'
                      : 'text.secondary',
                    transition: 'background-color 0.08s ease',
                  }}
                >
                  {lbl}
                </Box>
              );
            })}
          </Box>

          {/* Bass row */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: '56px repeat(16, minmax(0, 1fr))',
              gap: 0.5,
              mb: 0.75,
              alignItems: 'stretch',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center' }}>
              <Typography
                variant="caption"
                sx={{
                  fontWeight: 800,
                  fontSize: '0.7rem',
                  color: 'primary.main',
                  textTransform: 'uppercase',
                }}
              >
                {tg.gridBass}
              </Typography>
            </Box>
            {Array.from({ length: 16 }).map((_, idx) => {
              const bassStep = bassStepBySlot[idx];
              const isCurrent = activeStepInBar === idx && (isLive || isDemoPlaying) && !isCountIn;
              const status = isLive ? stepStatuses[idx] : undefined;

              let bg = alpha(theme.palette.text.primary, isDark ? 0.03 : 0.03);
              let borderColor = alpha(theme.palette.divider, isDark ? 0.55 : 0.7);
              let fg = theme.palette.text.primary;

              if (bassStep) {
                if (status === 'perfect') {
                  bg = theme.palette.success.main;
                  borderColor = theme.palette.success.main;
                  fg = '#ffffff';
                } else if (status === 'good') {
                  bg = theme.palette.warning.main;
                  borderColor = theme.palette.warning.main;
                  fg = '#111111';
                } else if (status === 'missed') {
                  bg = alpha(theme.palette.error.main, 0.22);
                  borderColor = theme.palette.error.main;
                  fg = theme.palette.error.main;
                } else if (bassStep.kind === 'ghost') {
                  bg = alpha(theme.palette.secondary.main, isDark ? 0.2 : 0.14);
                  borderColor = alpha(theme.palette.secondary.main, 0.7);
                  fg = theme.palette.secondary.main;
                } else {
                  bg = alpha(theme.palette.primary.main, isDark ? 0.2 : 0.14);
                  borderColor = alpha(theme.palette.primary.main, 0.72);
                  fg = isDark ? '#ffffff' : theme.palette.primary.dark;
                }
              }

              const noteText = bassStep
                ? bassStep.kind === 'ghost'
                  ? '×'
                  : translateNoteName(NOTE_NAMES[bassStep.midi % 12], settings.noteNaming)
                : '';

              const fretHint = bassStep && bassStep.kind !== 'ghost' ? stepFretHints[idx] : '';

              return (
                <Tooltip
                  key={idx}
                  title={
                    bassStep
                      ? bassStep.kind === 'ghost'
                        ? tg.ghostHint
                        : `${noteText} (${fretHint})${
                            bassStep.kind === 'staccato' ? ` · ${tg.staccatoHint}` : ''
                          }`
                      : ''
                  }
                  disableHoverListener={!bassStep}
                >
                  <Box
                    sx={{
                      minHeight: 54,
                      borderRadius: 1.5,
                      border: '1.5px solid',
                      borderColor: isCurrent ? theme.palette.primary.light : borderColor,
                      bgcolor: bg,
                      color: fg,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      position: 'relative',
                      boxShadow: isCurrent
                        ? `0 0 0 2px ${alpha(theme.palette.primary.main, 0.5)}`
                        : 'none',
                      transition: 'all 0.08s ease',
                    }}
                  >
                    {bassStep ? (
                      <>
                        <Typography
                          sx={{
                            fontWeight: 900,
                            fontSize: bassStep.kind === 'ghost' ? '1rem' : '0.82rem',
                            lineHeight: 1.1,
                            fontFamily: '"Plus Jakarta Sans", sans-serif',
                          }}
                        >
                          {noteText}
                        </Typography>
                        {bassStep.kind === 'staccato' && (
                          <Box
                            sx={{
                              width: 4,
                              height: 4,
                              borderRadius: '50%',
                              bgcolor: 'currentColor',
                              mt: 0.25,
                            }}
                          />
                        )}
                        {fretHint && (
                          <Typography
                            sx={{
                              fontSize: '0.58rem',
                              fontWeight: 700,
                              opacity: 0.78,
                              mt: 0.25,
                              fontFamily: '"JetBrains Mono", monospace',
                            }}
                          >
                            {fretHint}
                          </Typography>
                        )}
                      </>
                    ) : (
                      <Box
                        sx={{
                          width: 4,
                          height: 4,
                          borderRadius: '50%',
                          bgcolor: alpha(theme.palette.text.secondary, 0.2),
                        }}
                      />
                    )}
                  </Box>
                </Tooltip>
              );
            })}
          </Box>

          {/* Kick row */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: '56px repeat(16, minmax(0, 1fr))',
              gap: 0.5,
              mb: 0.5,
              alignItems: 'center',
              opacity: isDropoutBar ? 0.3 : 1,
              transition: 'opacity 0.2s ease',
            }}
          >
            <Typography
              variant="caption"
              sx={{
                fontWeight: 700,
                fontSize: '0.68rem',
                color: 'warning.main',
                textTransform: 'uppercase',
              }}
            >
              {tg.gridKick}
            </Typography>
            {Array.from({ length: 16 }).map((_, idx) => {
              const hasKick = grooveConfig.drumPattern.kick.includes(idx);
              const isCurrent = activeStepInBar === idx && (isLive || isDemoPlaying) && !isCountIn;
              return (
                <Box
                  key={idx}
                  sx={{
                    height: 18,
                    borderRadius: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: hasKick
                      ? isCurrent
                        ? theme.palette.warning.main
                        : alpha(theme.palette.warning.main, isDark ? 0.28 : 0.22)
                      : alpha(theme.palette.text.primary, 0.02),
                    border: '1px solid',
                    borderColor: hasKick
                      ? alpha(theme.palette.warning.main, 0.65)
                      : 'transparent',
                  }}
                >
                  {hasKick && (
                    <Box
                      sx={{
                        width: 7,
                        height: 7,
                        borderRadius: '50%',
                        bgcolor: isCurrent ? '#111' : theme.palette.warning.main,
                      }}
                    />
                  )}
                </Box>
              );
            })}
          </Box>

          {/* Snare row */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: '56px repeat(16, minmax(0, 1fr))',
              gap: 0.5,
              alignItems: 'center',
              opacity: isDropoutBar ? 0.3 : 1,
              transition: 'opacity 0.2s ease',
            }}
          >
            <Typography
              variant="caption"
              sx={{
                fontWeight: 700,
                fontSize: '0.68rem',
                color: 'text.secondary',
                textTransform: 'uppercase',
              }}
            >
              {tg.gridSnare}
            </Typography>
            {Array.from({ length: 16 }).map((_, idx) => {
              const hasSnare = grooveConfig.drumPattern.snare.includes(idx);
              const isCurrent = activeStepInBar === idx && (isLive || isDemoPlaying) && !isCountIn;
              return (
                <Box
                  key={idx}
                  sx={{
                    height: 16,
                    borderRadius: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    bgcolor: hasSnare
                      ? isCurrent
                        ? theme.palette.info.main
                        : alpha(theme.palette.info.main, isDark ? 0.24 : 0.16)
                      : alpha(theme.palette.text.primary, 0.02),
                    border: '1px solid',
                    borderColor: hasSnare
                      ? alpha(theme.palette.info.main, 0.55)
                      : 'transparent',
                  }}
                >
                  {hasSnare && (
                    <Box
                      sx={{
                        width: 10,
                        height: 3,
                        borderRadius: 2,
                        bgcolor: isCurrent ? '#fff' : theme.palette.info.main,
                      }}
                    />
                  )}
                </Box>
              );
            })}
          </Box>
        </Box>
      </Box>
    );
  };

  // =========================================================================
  // VIEW 3: FINISHED SUMMARY
  // =========================================================================
  if (phase === 'finished' && sessionResult) {
    return (
      <Container maxWidth="sm" sx={{ py: 3 }}>
        {pocketBreakdown && (
          <Paper
            variant="outlined"
            sx={{
              p: 2,
              mb: 2,
              borderRadius: 2,
              bgcolor: alpha(theme.palette.primary.main, isDark ? 0.07 : 0.04),
              borderColor: alpha(theme.palette.primary.main, 0.25),
            }}
          >
            <Typography
              variant="caption"
              sx={{
                display: 'block',
                textAlign: 'center',
                fontWeight: 800,
                letterSpacing: 1.2,
                textTransform: 'uppercase',
                color: 'primary.main',
                mb: 1.5,
              }}
            >
              {tg.pocketBreakdown}
            </Typography>
            <Stack direction="row" justifyContent="space-around" alignItems="center">
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" sx={{ fontWeight: 900, color: 'success.main' }}>
                  {pocketBreakdown.perfect}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {tg.inThePocket}
                </Typography>
              </Box>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" sx={{ fontWeight: 900, color: 'warning.main' }}>
                  {pocketBreakdown.good}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {tg.closeHits}
                </Typography>
              </Box>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" sx={{ fontWeight: 900, color: 'error.main' }}>
                  {pocketBreakdown.missed}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {tg.missedHits}
                </Typography>
              </Box>
              <Box sx={{ textAlign: 'center' }}>
                <Typography
                  variant="h6"
                  sx={{ fontWeight: 900, fontFamily: '"JetBrains Mono", monospace' }}
                >
                  ±{pocketBreakdown.avgOffsetMs}ms
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {tg.avgOffset}
                </Typography>
              </Box>
            </Stack>
          </Paper>
        )}
        <ScoreSummary
          result={sessionResult}
          onClose={handleBack}
          onReplay={handleReplayInternal}
          onNext={onNext}
        />
      </Container>
    );
  }

  // =========================================================================
  // VIEW 1: PRE-EXERCISE GROOVE BRIEFING
  // =========================================================================
  if (phase === 'briefing') {
    return (
      <Container maxWidth="lg" sx={{ py: { xs: 2, md: 3 } }}>
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={handleBack}
            color="inherit"
            size="small"
            sx={{ fontWeight: 700, opacity: 0.8 }}
          >
            {tg.backBtn}
          </Button>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            <Chip label={`${tAll.program.day} ${day}`} size="small" color="primary" sx={{ fontWeight: 800 }} />
            <Chip label={phaseLabel} size="small" variant="outlined" sx={{ fontWeight: 700 }} />
            <Chip label={categoryLabel} size="small" color="secondary" variant="outlined" sx={{ fontWeight: 700 }} />
          </Stack>
        </Stack>

        <Paper
          elevation={0}
          sx={{
            p: { xs: 2.5, md: 3.5 },
            borderRadius: 3,
            border: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.paper',
          }}
        >
          {/* Header */}
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            justifyContent="space-between"
            alignItems={{ xs: 'flex-start', md: 'center' }}
            spacing={2}
            sx={{ mb: 2.5 }}
          >
            <Box>
              <Typography variant="h4" sx={{ fontWeight: 900, letterSpacing: '-0.02em', mb: 0.5 }}>
                {translateTextWithNotes(title, settings.noteNaming)}
              </Typography>
              <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 680 }}>
                {translateTextWithNotes(description, settings.noteNaming)}
              </Typography>
            </Box>

            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
              <Chip
                icon={<GraphicEqIcon fontSize="small" />}
                label={`${bpm} BPM`}
                size="small"
                sx={{ fontWeight: 800, fontFamily: '"JetBrains Mono", monospace' }}
              />
              <Chip
                label={`${tg.keyLabel}: ${displayKey}`}
                size="small"
                variant="outlined"
                sx={{ fontWeight: 700 }}
              />
              <Chip
                label={feelText}
                size="small"
                variant="outlined"
                sx={{ fontWeight: 700 }}
              />
              <Chip
                label={`${grooveConfig.bars} ${tg.barsUnit}`}
                size="small"
                variant="outlined"
                sx={{ fontWeight: 700 }}
              />
              {grooveConfig.dropoutBar !== undefined && (
                <Chip
                  label={tg.gapClickBadge}
                  size="small"
                  color="warning"
                  sx={{ fontWeight: 800 }}
                />
              )}
            </Stack>
          </Stack>

          {/* Coaching Tip */}
          <Box
            sx={{
              p: 2,
              mb: 3,
              borderRadius: 2,
              bgcolor: alpha(theme.palette.primary.main, isDark ? 0.08 : 0.05),
              border: '1px solid',
              borderColor: alpha(theme.palette.primary.main, 0.22),
              display: 'flex',
              gap: 1.5,
              alignItems: 'flex-start',
            }}
          >
            <LightbulbIcon color="primary" sx={{ mt: 0.2, fontSize: 20, flexShrink: 0 }} />
            <Box>
              <Typography
                variant="caption"
                sx={{
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: 1,
                  color: 'primary.main',
                  display: 'block',
                  mb: 0.25,
                }}
              >
                {tg.pocketTipTitle}
              </Typography>
              <Typography variant="body2" sx={{ lineHeight: 1.55 }}>
                {localizedTip}
              </Typography>
            </Box>
          </Box>

          {/* Pattern Preview Grid */}
          <Box sx={{ mb: 3 }}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="center"
              sx={{ mb: 1.25 }}
              flexWrap="wrap"
              gap={1}
            >
              <Typography variant="subtitle2" sx={{ fontWeight: 800, letterSpacing: 0.4 }}>
                {tg.patternPreviewTitle}
              </Typography>
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Typography variant="caption" color="text.secondary">
                  × = {tg.ghostLabel} &nbsp;·&nbsp; • = {tg.staccatoHint}
                </Typography>
              </Stack>
            </Stack>
            {renderGrooveGrid(false)}
          </Box>

          <Divider sx={{ my: 2.5 }} />

          {/* Studio Controls Row */}
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={2}
            alignItems={{ xs: 'stretch', sm: 'center' }}
            justifyContent="space-between"
          >
            <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap" useFlexGap>
              {/* Hear the Groove Demo */}
              <Button
                variant={isDemoPlaying ? 'contained' : 'outlined'}
                color={isDemoPlaying ? 'secondary' : 'primary'}
                startIcon={isDemoPlaying ? <StopIcon /> : <HearingIcon />}
                onClick={toggleDemo}
                sx={{ fontWeight: 800 }}
              >
                {isDemoPlaying ? tg.stopDemo : tg.hearGroove}
              </Button>

              {/* Tempo Stepper */}
              <Paper
                variant="outlined"
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  px: 0.5,
                  py: 0.25,
                  borderRadius: 2,
                }}
              >
                <IconButton
                  size="small"
                  onClick={() => setBpm((b) => Math.max(55, b - 5))}
                  aria-label="Decrease BPM"
                >
                  <RemoveIcon fontSize="small" />
                </IconButton>
                <Typography
                  variant="body2"
                  sx={{
                    px: 1.25,
                    fontWeight: 800,
                    fontFamily: '"JetBrains Mono", monospace',
                    minWidth: 74,
                    textAlign: 'center',
                  }}
                >
                  {bpm} BPM
                </Typography>
                <IconButton
                  size="small"
                  onClick={() => setBpm((b) => Math.min(145, b + 5))}
                  aria-label="Increase BPM"
                >
                  <AddIcon fontSize="small" />
                </IconButton>
              </Paper>

              {/* Guide Bass Live Toggle */}
              <Button
                variant={guideBassLive ? 'contained' : 'outlined'}
                color="inherit"
                size="small"
                startIcon={guideBassLive ? <VolumeUpIcon /> : <VolumeOffIcon />}
                onClick={() => setGuideBassLive((v) => !v)}
                sx={{ fontWeight: 700, py: 0.85 }}
              >
                {tg.guideBass}: {guideBassLive ? tg.on : tg.off}
              </Button>

              {/* Calibration Toggle */}
              <Button
                variant="text"
                size="small"
                startIcon={<TuneIcon />}
                onClick={() => setShowCalibration((v) => !v)}
                sx={{ fontWeight: 700 }}
              >
                {tg.latencyLabel}: {settings.grooveLatencyMs}ms
              </Button>
            </Stack>

            {/* Primary Start CTA */}
            <Button
              variant="contained"
              size="large"
              startIcon={<PlayArrowIcon />}
              onClick={startSession}
              sx={{
                px: 3.5,
                py: 1.2,
                fontWeight: 900,
                borderRadius: 2,
                boxShadow: `0 6px 20px ${alpha(theme.palette.primary.main, 0.35)}`,
              }}
            >
              {tg.startSession}
            </Button>
          </Stack>

          {/* Optional Latency Calibration Drawer */}
          <Collapse in={showCalibration}>
            <Box
              sx={{
                mt: 2.5,
                p: 2,
                borderRadius: 2,
                bgcolor: alpha(theme.palette.text.primary, isDark ? 0.04 : 0.03),
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
                alignItems={{ xs: 'flex-start', sm: 'center' }}
                justifyContent="space-between"
              >
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                    {tg.calTitle}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {tg.calDesc}
                  </Typography>
                </Box>

                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() =>
                      updateSettings({
                        grooveLatencyMs: Math.max(0, (settings.grooveLatencyMs ?? 45) - 10),
                      })
                    }
                  >
                    -10ms
                  </Button>
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 800,
                      fontFamily: '"JetBrains Mono", monospace',
                      minWidth: 52,
                      textAlign: 'center',
                    }}
                  >
                    {settings.grooveLatencyMs}ms
                  </Typography>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() =>
                      updateSettings({
                        grooveLatencyMs: Math.min(180, (settings.grooveLatencyMs ?? 45) + 10),
                      })
                    }
                  >
                    +10ms
                  </Button>

                  <Button
                    size="small"
                    variant={isCalibrating ? 'contained' : 'outlined'}
                    color={isCalibrating ? 'warning' : 'primary'}
                    startIcon={isCalibrating ? <StopIcon /> : <MicIcon />}
                    onClick={toggleCalibration}
                    sx={{ fontWeight: 800 }}
                  >
                    {isCalibrating ? `${tg.calStop} (${calSamples.length}/4)` : tg.calAutoBtn}
                  </Button>
                </Stack>
              </Stack>

              {calStatus && (
                <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 1.25 }}>
                  {!isCalibrating && <CheckCircleIcon color="success" fontSize="small" />}
                  <Typography
                    variant="caption"
                    sx={{
                      fontWeight: 700,
                      color: isCalibrating ? 'warning.main' : 'success.main',
                    }}
                  >
                    {calStatus}
                  </Typography>
                </Stack>
              )}
            </Box>
          </Collapse>

          {micError && (
            <Alert severity="error" sx={{ mt: 2 }}>
              {micError}
            </Alert>
          )}
        </Paper>
      </Container>
    );
  }

  // =========================================================================
  // VIEW 2: LIVE GROOVE COCKPIT
  // =========================================================================
  const totalEvaluated = liveStats.perfect + liveStats.good + liveStats.missed;
  const liveAccuracy =
    totalEvaluated > 0
      ? Math.round(((liveStats.perfect + liveStats.good) / totalEvaluated) * 100)
      : 100;

  // Map deltaMs (-130..+130) to 0..100% position on Pocket Meter
  const meterPercent = lastFeedback
    ? Math.max(4, Math.min(96, 50 + (lastFeedback.deltaMs / GOOD_WINDOW_MS) * 46))
    : 50;

  const feedbackColor = !lastFeedback
    ? 'text.secondary'
    : lastFeedback.status === 'perfect' || lastFeedback.status === 'ghost'
    ? 'success.main'
    : 'warning.main';

  const feedbackText = !lastFeedback
    ? isCountIn
      ? tg.countInGetReady
      : tg.listenAndLock
    : lastFeedback.status === 'ghost'
    ? `${tg.ghostLocked} (${lastFeedback.deltaMs >= 0 ? '+' : ''}${lastFeedback.deltaMs}ms)`
    : lastFeedback.status === 'perfect'
    ? `${tg.inThePocket} (${lastFeedback.deltaMs >= 0 ? '+' : ''}${lastFeedback.deltaMs}ms)`
    : lastFeedback.status === 'early'
    ? `${tg.slightlyEarly} (${lastFeedback.deltaMs}ms)`
    : `${tg.slightlyLate} (+${lastFeedback.deltaMs}ms)`;

  const countInBeat = Math.floor(Math.max(0, activeStepInBar) / 4) + 1;

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 1.5, md: 2.5 } }}>
      {/* Top Studio Bar */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        justifyContent="space-between"
        spacing={1.5}
        sx={{ mb: 2 }}
      >
        <Stack direction="row" spacing={1.25} alignItems="center">
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={handleAbortToBriefing}
            color="inherit"
            size="small"
            sx={{ fontWeight: 700 }}
          >
            {tg.briefingBtn}
          </Button>
          <Chip label={`${tAll.program.day} ${day}`} size="small" color="primary" sx={{ fontWeight: 800 }} />
          <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
            {translateTextWithNotes(title, settings.noteNaming)}
          </Typography>
        </Stack>

        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
          <Box sx={{ width: 92 }}>
            <VuMeter rms={rms} threshold={settings.rmsThreshold} />
          </Box>
          {detectedNoteLabel && (
            <Chip
              label={detectedNoteLabel}
              size="small"
              color="primary"
              variant="outlined"
              sx={{ fontWeight: 800, fontFamily: '"JetBrains Mono", monospace', minWidth: 42 }}
            />
          )}
          <Button
            size="small"
            variant={guideBassLive ? 'contained' : 'outlined'}
            color="inherit"
            startIcon={guideBassLive ? <VolumeUpIcon /> : <VolumeOffIcon />}
            onClick={() => setGuideBassLive((v) => !v)}
            sx={{ fontWeight: 700 }}
          >
            {tg.guideBass}
          </Button>
          <Button
            size="small"
            variant="outlined"
            startIcon={<ReplayIcon />}
            onClick={startSession}
            sx={{ fontWeight: 700 }}
          >
            {tg.restartBtn}
          </Button>
          <IconButton
            size="small"
            onClick={() => setShowTip((v) => !v)}
            color={showTip ? 'primary' : 'default'}
            aria-label="Toggle Coaching Tip"
          >
            {showTip ? <ExpandLessIcon /> : <LightbulbIcon fontSize="small" />}
          </IconButton>
        </Stack>
      </Stack>

      <Collapse in={showTip}>
        <Paper
          variant="outlined"
          sx={{
            p: 1.5,
            mb: 2,
            borderRadius: 2,
            bgcolor: alpha(theme.palette.primary.main, isDark ? 0.08 : 0.05),
            borderColor: alpha(theme.palette.primary.main, 0.25),
          }}
        >
          <Typography variant="body2">{localizedTip}</Typography>
        </Paper>
      </Collapse>

      {/* Main Cockpit Card */}
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, md: 3 },
          borderRadius: 3,
          border: '1px solid',
          borderColor: isDropoutBar ? 'warning.main' : 'divider',
          bgcolor: 'background.paper',
          transition: 'border-color 0.2s ease',
        }}
      >
        {/* Status Banner: Count-in / Bar Progress / Gap Click Alert */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          alignItems="center"
          justifyContent="space-between"
          spacing={1.5}
          sx={{ mb: 2.5 }}
        >
          <Stack direction="row" spacing={1.5} alignItems="center">
            {isCountIn ? (
              <Chip
                label={`${tg.countInLabel}: ${countInBeat} / 4`}
                color="secondary"
                sx={{ fontWeight: 900, fontSize: '0.88rem', px: 1 }}
              />
            ) : isDropoutBar ? (
              <Chip
                label={tg.silentBarAlert}
                color="warning"
                sx={{ fontWeight: 900, fontSize: '0.85rem', px: 1 }}
              />
            ) : (
              <Chip
                label={`${tg.barLabel} ${Math.max(1, activeBarIndex + 1)} / ${grooveConfig.bars}`}
                color="primary"
                sx={{ fontWeight: 900, fontSize: '0.85rem', px: 1 }}
              />
            )}
            <Typography
              variant="body2"
              color="text.secondary"
              sx={{ fontWeight: 700, fontFamily: '"JetBrains Mono", monospace' }}
            >
              {bpm} BPM · {feelText}
            </Typography>
          </Stack>

          {/* Compact Live Metrics */}
          <Stack direction="row" spacing={2.5} alignItems="center">
            <Box sx={{ textAlign: 'center' }}>
              <Typography
                variant="subtitle2"
                sx={{ fontWeight: 900, fontFamily: '"JetBrains Mono", monospace' }}
              >
                {liveAccuracy}%
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.68rem' }}>
                {tg.pocketScore}
              </Typography>
            </Box>
            <Box sx={{ textAlign: 'center' }}>
              <Typography
                variant="subtitle2"
                sx={{
                  fontWeight: 900,
                  color: 'success.main',
                  fontFamily: '"JetBrains Mono", monospace',
                }}
              >
                {liveStats.streak}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.68rem' }}>
                {tg.streakLabel}
              </Typography>
            </Box>
            <Box sx={{ textAlign: 'center' }}>
              <Typography
                variant="subtitle2"
                sx={{ fontWeight: 900, fontFamily: '"JetBrains Mono", monospace' }}
              >
                ±{liveStats.avgOffsetMs}ms
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ fontSize: '0.68rem' }}>
                {tg.avgOffset}
              </Typography>
            </Box>
          </Stack>
        </Stack>

        {/* POCKET TIMING METER */}
        <Box
          sx={{
            p: 2,
            mb: 3,
            borderRadius: 2.5,
            bgcolor: alpha(theme.palette.text.primary, isDark ? 0.04 : 0.025),
            border: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            sx={{ mb: 1.25 }}
          >
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 800 }}>
              ← {tg.earlyLabel}
            </Typography>
            <Typography
              variant="subtitle2"
              sx={{
                fontWeight: 900,
                color: feedbackColor,
                fontFamily: '"JetBrains Mono", monospace',
                letterSpacing: 0.3,
              }}
            >
              {feedbackText}
            </Typography>
            <Typography variant="caption" color="text.secondary" sx={{ fontWeight: 800 }}>
              {tg.lateLabel} →
            </Typography>
          </Stack>

          {/* Meter Track */}
          <Box
            sx={{
              position: 'relative',
              height: 22,
              borderRadius: 11,
              bgcolor: alpha(theme.palette.text.primary, isDark ? 0.1 : 0.08),
              overflow: 'hidden',
            }}
          >
            {/* Green In-The-Pocket center zone (±58ms out of ±130ms ≈ 45% width centered) */}
            <Box
              sx={{
                position: 'absolute',
                left: '28%',
                right: '28%',
                top: 0,
                bottom: 0,
                bgcolor: alpha(theme.palette.success.main, isDark ? 0.28 : 0.22),
                borderLeft: `1px dashed ${alpha(theme.palette.success.main, 0.6)}`,
                borderRight: `1px dashed ${alpha(theme.palette.success.main, 0.6)}`,
              }}
            />

            {/* Exact 0ms Center Tick */}
            <Box
              sx={{
                position: 'absolute',
                left: '50%',
                top: 0,
                bottom: 0,
                width: 2,
                transform: 'translateX(-50%)',
                bgcolor: alpha(theme.palette.success.main, 0.85),
              }}
            />

            {/* Animated Needle */}
            <Box
              sx={{
                position: 'absolute',
                left: `${meterPercent}%`,
                top: '50%',
                width: 14,
                height: 14,
                borderRadius: '50%',
                transform: 'translate(-50%, -50%)',
                bgcolor: !lastFeedback
                  ? 'text.disabled'
                  : lastFeedback.status === 'perfect' || lastFeedback.status === 'ghost'
                  ? 'success.main'
                  : 'warning.main',
                boxShadow: lastFeedback
                  ? `0 0 12px ${
                      lastFeedback.status === 'perfect' || lastFeedback.status === 'ghost'
                        ? theme.palette.success.main
                        : theme.palette.warning.main
                    }`
                  : 'none',
                transition: 'left 0.12s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            />
          </Box>
        </Box>

        {/* Live 16-Step Groove Grid */}
        {renderGrooveGrid(true)}

        {/* Footer Controls */}
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{ mt: 2.5, pt: 2, borderTop: '1px solid', borderColor: 'divider' }}
          flexWrap="wrap"
          gap={1}
        >
          <Typography variant="caption" color="text.secondary">
            {tg.liveHint}
          </Typography>
          <Button
            size="small"
            color="error"
            variant="outlined"
            startIcon={<StopIcon />}
            onClick={handleAbortToBriefing}
            sx={{ fontWeight: 700 }}
          >
            {tg.stopSession}
          </Button>
        </Stack>
      </Paper>
    </Container>
  );
};

export default GrooveSessionRunner;
