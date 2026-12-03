import { DayTask } from './program30days';
import { GrooveBassStep, GrooveDrumPattern } from '../audio/grooveDrumEngine';

export type GrooveCategory = 'pocket' | 'duration' | 'syncopation' | 'ghost' | 'style' | 'lab';

export interface GrooveTaskConfig {
  phase: 1 | 2 | 3 | 4 | 5 | 6;
  category: GrooveCategory;
  bpm: number;
  bars: number;
  swing: number; // 0 = straight, 0.33 = triplet shuffle
  keyLabel: string; // e.g., 'E', 'A', 'G', 'D'
  feelLabel: 'straight' | 'swing';
  dropoutBar?: number; // 0-based bar index inside a 4-bar cycle where drums drop out
  drumPattern: GrooveDrumPattern;
  bassSteps: GrooveBassStep[];
  focusTip: string;
  focusTip_fr: string;
  focusTip_es: string;
}

// String indices: 0=G, 1=D, 2=A, 3=E, 4=B
const G_STR = 0;
const D_STR = 1;
const A_STR = 2;
const E_STR = 3;

// Useful bass MIDI pitches:
// E1=28, F#1=30, G1=31, G#1=32, A1=33, Bb1=34, B1=35, C2=36, C#2=37, D2=38, Eb2=39, E2=40, F2=41, F#2=42, G2=43, A2=45

// Reusable drum grooves (16-step grid: 0=1, 2=1&, 4=2, 6=2&, 8=3, 10=3&, 12=4, 14=4&)
const DRUM_BASIC_ROCK: GrooveDrumPattern = {
  kick: [0, 8],
  snare: [4, 12],
  hihat: [0, 2, 4, 6, 8, 10, 12, 14],
};

const DRUM_KICK_PUSH: GrooveDrumPattern = {
  kick: [0, 8, 10],
  snare: [4, 12],
  hihat: [0, 2, 4, 6, 8, 10, 12, 14],
};

const DRUM_POP_DOTTED: GrooveDrumPattern = {
  kick: [0, 6, 8],
  snare: [4, 12],
  hihat: [0, 2, 4, 6, 8, 10, 12, 14],
};

const DRUM_PUSH_4AND: GrooveDrumPattern = {
  kick: [0, 8, 14],
  snare: [4, 12],
  hihat: [0, 2, 4, 6, 8, 10, 12, 14],
  openHat: [14],
};

const DRUM_DISCO: GrooveDrumPattern = {
  kick: [0, 4, 8, 12],
  snare: [4, 12],
  hihat: [0, 4, 8, 12],
  openHat: [2, 6, 10, 14],
};

const DRUM_FUNK: GrooveDrumPattern = {
  kick: [0, 7, 10],
  snare: [4, 12],
  hihat: [0, 2, 4, 6, 8, 10, 12, 14],
};

const DRUM_MOTOWN: GrooveDrumPattern = {
  kick: [0, 6, 10],
  snare: [4, 12],
  hihat: [0, 2, 4, 6, 8, 10, 12, 14],
};

const DRUM_SHUFFLE: GrooveDrumPattern = {
  kick: [0, 8],
  snare: [4, 12],
  hihat: [0, 2, 4, 6, 8, 10, 12, 14],
};

const DRUM_REGGAE: GrooveDrumPattern = {
  kick: [8],
  snare: [8],
  hihat: [0, 2, 4, 6, 8, 10, 12, 14],
};

const DRUM_RNB_DEEP: GrooveDrumPattern = {
  kick: [0, 6, 10],
  snare: [4, 12],
  hihat: [0, 2, 4, 6, 8, 10, 12, 14],
  openHat: [14],
};

export const GROOVE_POCKET_PROGRAM: DayTask[] = [
  // =========================================================================
  // PHASE 1: THE POCKET & KICK LOCK (Days 1–5)
  // =========================================================================
  {
    day: 1,
    title: 'Finding "The One"',
    description: 'Drop a deep, confident E root right on Beat 1 with the kick drum and let it ring cleanly across the bar.',
    title_fr: 'Trouver le « Temps 1 »',
    description_fr: 'Posez un E solide exactement sur le temps 1 avec la grosse caisse et laissez-le résonner proprement.',
    title_es: 'Encontrar el «Tiempo 1»',
    description_es: 'Toca un E firme exactamente en el tiempo 1 con el bombo y déjalo sonar limpio todo el compás.',
    strings: [E_STR],
    fretRange: [0, 5],
    grooveConfig: {
      phase: 1,
      category: 'pocket',
      bpm: 84,
      bars: 4,
      swing: 0,
      keyLabel: 'E',
      feelLabel: 'straight',
      drumPattern: DRUM_BASIC_ROCK,
      bassSteps: [{ step: 0, midi: 28, durationSteps: 16, kind: 'note', accent: true }],
      focusTip: 'Great bass playing starts with Beat 1 ("The One"). Listen to the kick drum and let your pluck land at the exact same millisecond—not early, not rushed.',
      focusTip_fr: 'Un bon groove commence toujours sur le temps 1. Écoutez la grosse caisse et faites tomber votre attaque au même milliseconde, sans presser.',
      focusTip_es: 'Un gran groove empieza en el tiempo 1. Escucha el bombo y haz que tu pulsación caiga en el mismo milisegundo, sin adelantarte.',
    },
  },
  {
    day: 2,
    title: 'Steady Quarter-Note Pulse',
    description: 'Walk steady quarter notes on beats 1, 2, 3, and 4 on the E string to build an unshakable internal pulse.',
    title_fr: 'Pulsation régulière en noires',
    description_fr: 'Jouez des noires régulières sur les temps 1, 2, 3 et 4 sur la corde E pour bâtir une horloge interne solide.',
    title_es: 'Pulso constante en negras',
    description_es: 'Toca negras estables en los tiempos 1, 2, 3 y 4 en la cuerda E para construir un reloj interno firme.',
    strings: [E_STR],
    fretRange: [0, 5],
    grooveConfig: {
      phase: 1,
      category: 'pocket',
      bpm: 86,
      bars: 4,
      swing: 0,
      keyLabel: 'E',
      feelLabel: 'straight',
      drumPattern: DRUM_BASIC_ROCK,
      bassSteps: [
        { step: 0, midi: 28, durationSteps: 4, kind: 'note', accent: true },
        { step: 4, midi: 28, durationSteps: 4, kind: 'note' },
        { step: 8, midi: 28, durationSteps: 4, kind: 'note' },
        { step: 12, midi: 28, durationSteps: 4, kind: 'note' },
      ],
      focusTip: 'Alternate index and middle fingers smoothly. Keep beats 2 and 4 locked directly on top of the snare drum crack.',
      focusTip_fr: 'Alternez index et majeur avec régularité. Calez les temps 2 et 4 pile sur la caisse claire.',
      focusTip_es: 'Alterna índice y medio de forma pareja. Alinea los tiempos 2 y 4 justo sobre la caja.',
    },
  },
  {
    day: 3,
    title: 'Locking Beat 1 & Beat 3',
    description: 'Anchor beats 1 and 3 on A with the kick drum, leaving open breathing room on the snare backbeats.',
    title_fr: 'Verrouiller les temps 1 et 3',
    description_fr: 'Ancrez les temps 1 et 3 sur A avec la grosse caisse en laissant la caisse claire respirer.',
    title_es: 'Bloquear tiempos 1 y 3',
    description_es: 'Ancla los tiempos 1 y 3 en A con el bombo, dejando espacio a la caja en los tiempos 2 y 4.',
    strings: [A_STR],
    fretRange: [0, 5],
    grooveConfig: {
      phase: 1,
      category: 'pocket',
      bpm: 88,
      bars: 4,
      swing: 0,
      keyLabel: 'A',
      feelLabel: 'straight',
      drumPattern: DRUM_BASIC_ROCK,
      bassSteps: [
        { step: 0, midi: 33, durationSteps: 8, kind: 'note', accent: true },
        { step: 8, midi: 33, durationSteps: 8, kind: 'note' },
      ],
      focusTip: 'Every kick hit should feel glued to your bass attack. Nod your head to the snare on 2 and 4 while your note sustains underneath.',
      focusTip_fr: 'Chaque coup de grosse caisse doit sembler collé à votre note. Ressentez la caisse claire sur 2 et 4 pendant que la basse tient dessous.',
      focusTip_es: 'Cada golpe de bombo debe sentirse pegado a tu nota. Siente la caja en 2 y 4 mientras tu bajo sostiene debajo.',
    },
  },
  {
    day: 4,
    title: 'The Classic Kick-Drum Lock',
    description: 'Match the signature rock & pop kick pattern: Beat 1, Beat 3, and the "&" of 3 (boom... boom-boom).',
    title_fr: 'Le verrouillage grosse caisse classique',
    description_fr: 'Suivez le motif de grosse caisse rock/pop incontournable : temps 1, temps 3 et le « et » du 3.',
    title_es: 'El clásico encaje con el bombo',
    description_es: 'Sigue el patrón clásico de bombo rock/pop: tiempo 1, tiempo 3 y la «y» del 3.',
    strings: [E_STR],
    fretRange: [0, 5],
    grooveConfig: {
      phase: 1,
      category: 'pocket',
      bpm: 88,
      bars: 4,
      swing: 0,
      keyLabel: 'E',
      feelLabel: 'straight',
      drumPattern: DRUM_KICK_PUSH,
      bassSteps: [
        { step: 0, midi: 28, durationSteps: 8, kind: 'note', accent: true },
        { step: 8, midi: 28, durationSteps: 2, kind: 'note' },
        { step: 10, midi: 28, durationSteps: 6, kind: 'note' },
      ],
      focusTip: 'The "&" of 3 (step 10) is the secret hook in hundreds of hit songs. Stay relaxed—most players rush the second note of the double kick.',
      focusTip_fr: 'Le « et » du 3 est la clé de centaines de morceaux. Restez détendu : la plupart des musiciens précipitent le deuxième coup.',
      focusTip_es: 'La «y» del 3 aparece en cientos de canciones. Mantente relajado: la mayoría apresura el segundo golpe.',
    },
  },
  {
    day: 5,
    title: 'Root & Fifth Kick Pocket',
    description: 'Combine Beat 1 on G with the 5th (D) on Beat 3 and the "&" of 3 to turn a simple kick lock into a real bassline.',
    title_fr: 'Pocket tonique et quinte',
    description_fr: 'Combinez le temps 1 sur G avec la quinte (D) sur le temps 3 et le « et » du 3 pour créer une vraie ligne de basse.',
    title_es: 'Pocket de tónica y quinta',
    description_es: 'Combina el tiempo 1 en G con la quinta (D) en el tiempo 3 y la «y» del 3 para crear una línea de bajo real.',
    strings: [E_STR, A_STR],
    fretRange: [3, 5],
    grooveConfig: {
      phase: 1,
      category: 'pocket',
      bpm: 90,
      bars: 4,
      swing: 0,
      keyLabel: 'G',
      feelLabel: 'straight',
      drumPattern: DRUM_KICK_PUSH,
      bassSteps: [
        { step: 0, midi: 31, durationSteps: 8, kind: 'note', accent: true }, // G1
        { step: 8, midi: 38, durationSteps: 2, kind: 'note' },               // D2
        { step: 10, midi: 38, durationSteps: 6, kind: 'note' },              // D2
      ],
      focusTip: 'Play G on E-string fret 3 and D on A-string fret 5. Keep your fretting hand quiet so the two strings never bleed together.',
      focusTip_fr: 'Jouez G corde E frette 3 et D corde A frette 5. Étouffez bien la corde précédente pour que les deux notes ne bavent pas ensemble.',
      focusTip_es: 'Toca G en cuerda E traste 3 y D en cuerda A traste 5. Mutea la cuerda anterior para que las notas no se superpongan.',
    },
  },

  // =========================================================================
  // PHASE 2: NOTE LENGTH, RESTS & BOUNCE (Days 6–10)
  // =========================================================================
  {
    day: 6,
    title: 'Stop on the Snare',
    description: 'Play A on Beat 1 and mute it cleanly right on Beat 2, then repeat on Beat 3 and mute on Beat 4.',
    title_fr: 'Couper sur la caisse claire',
    description_fr: 'Jouez A sur le temps 1 et étouffez net sur le temps 2, puis répétez sur les temps 3 et 4.',
    title_es: 'Cortar en la caja',
    description_es: 'Toca A en el tiempo 1 y silencia limpio en el tiempo 2; repite en los tiempos 3 y 4.',
    strings: [A_STR],
    fretRange: [0, 5],
    grooveConfig: {
      phase: 2,
      category: 'duration',
      bpm: 86,
      bars: 4,
      swing: 0,
      keyLabel: 'A',
      feelLabel: 'straight',
      drumPattern: DRUM_BASIC_ROCK,
      bassSteps: [
        { step: 0, midi: 33, durationSteps: 4, kind: 'note', accent: true },
        { step: 8, midi: 33, durationSteps: 4, kind: 'note' },
      ],
      focusTip: 'When you STOP a note creates as much groove as when you start it. Rest your plucking finger back onto the A string right when the snare hits.',
      focusTip_fr: 'Le moment où vous ARRÊTEZ une note crée autant de groove que son attaque. Reposez le doigt sur la corde A pile sur la caisse claire.',
      focusTip_es: 'El momento en que DETIENES una nota crea tanto groove como el ataque. Apoya el dedo en la cuerda A justo cuando suena la caja.',
    },
  },
  {
    day: 7,
    title: 'Staccato Quarter Bounce',
    description: 'Play short, punchy quarter notes on G with deliberate silence between every hit for instant bounce.',
    title_fr: 'Rebond staccato en noires',
    description_fr: 'Jouez des noires courtes et percutantes sur G avec de l\'air entre chaque coup pour créer du rebond.',
    title_es: 'Rebote staccato en negras',
    description_es: 'Toca negras cortas y con pegada en G dejando aire entre cada golpe para crear rebote.',
    strings: [E_STR],
    fretRange: [3, 5],
    grooveConfig: {
      phase: 2,
      category: 'duration',
      bpm: 92,
      bars: 4,
      swing: 0,
      keyLabel: 'G',
      feelLabel: 'straight',
      drumPattern: DRUM_BASIC_ROCK,
      bassSteps: [
        { step: 0, midi: 31, durationSteps: 2, kind: 'staccato', accent: true },
        { step: 4, midi: 31, durationSteps: 2, kind: 'staccato' },
        { step: 8, midi: 31, durationSteps: 2, kind: 'staccato' },
        { step: 12, midi: 31, durationSteps: 2, kind: 'staccato' },
      ],
      focusTip: 'Lift fretting pressure slightly (keep fingers touching the string) right after each pluck. Short notes make a groove feel twice as energetic.',
      focusTip_fr: 'Relâchez légèrement la pression main gauche (sans décoller les doigts) juste après chaque attaque. Les notes courtes dynamisent tout le groove.',
      focusTip_es: 'Libera un poco la presión de la mano izquierda (sin despegar los dedos) justo tras cada ataque. Las notas cortas dan energía al groove.',
    },
  },
  {
    day: 8,
    title: 'Legato vs. Staccato Contrast',
    description: 'Hold Beat 1 warm and full, then punch Beats 3 and 4 short and crisp to create push-and-pull tension.',
    title_fr: 'Contraste legato vs staccato',
    description_fr: 'Tenez le temps 1 long et rond, puis frappez les temps 3 et 4 courts et secs pour créer du relief.',
    title_es: 'Contraste legato vs staccato',
    description_es: 'Sostén el tiempo 1 largo y lleno, y luego toca los tiempos 3 y 4 cortos y secos para crear contraste.',
    strings: [E_STR],
    fretRange: [0, 5],
    grooveConfig: {
      phase: 2,
      category: 'duration',
      bpm: 90,
      bars: 4,
      swing: 0,
      keyLabel: 'E',
      feelLabel: 'straight',
      drumPattern: DRUM_BASIC_ROCK,
      bassSteps: [
        { step: 0, midi: 28, durationSteps: 8, kind: 'note', accent: true },
        { step: 8, midi: 28, durationSteps: 2, kind: 'staccato' },
        { step: 12, midi: 28, durationSteps: 2, kind: 'staccato' },
      ],
      focusTip: 'Mixing long and short notes on the exact same pitch turns one single note into a memorable hook.',
      focusTip_fr: 'Mélanger notes longues et courtes sur une seule hauteur suffit à transformer une note unique en motif accrocheur.',
      focusTip_es: 'Mezclar notas largas y cortas sobre la misma nota convierte un solo tono en un gancho memorable.',
    },
  },
  {
    day: 9,
    title: 'The Heavy Rest Pocket',
    description: 'Play Beat 1, drop into silence on Beat 2, sneak in on the "&" of 2, hit Beat 3, and mute clean on Beat 4.',
    title_fr: 'Le pocket des silences lourds',
    description_fr: 'Jouez le temps 1, silence sur le 2, revenez sur le « et » du 2, temps 3, puis coupez net sur le 4.',
    title_es: 'Pocket de silencios pesados',
    description_es: 'Toca el tiempo 1, silencio en el 2, entra en la «y» del 2, tiempo 3, y silencia limpio en el 4.',
    strings: [A_STR],
    fretRange: [0, 5],
    grooveConfig: {
      phase: 2,
      category: 'duration',
      bpm: 88,
      bars: 4,
      swing: 0,
      keyLabel: 'A',
      feelLabel: 'straight',
      drumPattern: DRUM_POP_DOTTED,
      bassSteps: [
        { step: 0, midi: 33, durationSteps: 4, kind: 'note', accent: true },
        { step: 6, midi: 33, durationSteps: 2, kind: 'staccato' },
        { step: 8, midi: 33, durationSteps: 4, kind: 'note' },
      ],
      focusTip: 'Leaving Beat 2 and Beat 4 wide open lets the snare pop out of the mix. That empty space is where listeners start nodding their heads.',
      focusTip_fr: 'Laisser les temps 2 et 4 vides fait ressortir la caisse claire dans le mix. C\'est cet espace vide qui fait bouger la tête.',
      focusTip_es: 'Dejar abiertos los tiempos 2 y 4 hace que la caja brille en la mezcla. Ese espacio vacío es lo que hace mover la cabeza.',
    },
  },
  {
    day: 10,
    title: 'Root–Octave Space Groove',
    description: 'Bounce between low A (open/fret 5) and high A octave with crisp staccato gaps around the snare.',
    title_fr: 'Groove tonique-octave aéré',
    description_fr: 'Rebondissez entre A grave et A octave aiguë avec des silences secs autour de la caisse claire.',
    title_es: 'Groove espaciado tónica-octava',
    description_es: 'Rebota entre A grave y su octava aguda con espacios staccato limpios alrededor de la caja.',
    strings: [E_STR, D_STR],
    fretRange: [5, 7],
    grooveConfig: {
      phase: 2,
      category: 'duration',
      bpm: 92,
      bars: 4,
      swing: 0,
      keyLabel: 'A',
      feelLabel: 'straight',
      drumPattern: DRUM_KICK_PUSH,
      bassSteps: [
        { step: 0, midi: 33, durationSteps: 4, kind: 'note', accent: true }, // A1
        { step: 6, midi: 45, durationSteps: 2, kind: 'staccato' },           // A2
        { step: 8, midi: 33, durationSteps: 2, kind: 'staccato' },           // A1
        { step: 10, midi: 45, durationSteps: 2, kind: 'staccato' },          // A2
      ],
      focusTip: 'Play low A on E-string fret 5 (index) and high A on D-string fret 7 (pinky). Keep the high octave light and snappy.',
      focusTip_fr: 'Jouez A grave corde E frette 5 (index) et A aigu corde D frette 7 (auriculaire). Gardez l\'octave légère et claquante.',
      focusTip_es: 'Toca A grave en cuerda E traste 5 (índice) y A agudo en cuerda D traste 7 (meñique). Mantén la octava ligera y ágil.',
    },
  },

  // =========================================================================
  // PHASE 3: SUBDIVISIONS & SYNCOPATION (Days 11–15)
  // =========================================================================
  {
    day: 11,
    title: 'Driving 8th-Note Motor',
    description: 'Play eight tight, even 8th notes per bar on A with a confident accent on Beat 1.',
    title_fr: 'Moteur de croches régulières',
    description_fr: 'Jouez huit croches serrées et régulières par mesure sur A avec un accent franc sur le temps 1.',
    title_es: 'Motor constante de corcheas',
    description_es: 'Toca ocho corcheas firmes y parejas por compás en A con un acento claro en el tiempo 1.',
    strings: [A_STR],
    fretRange: [0, 5],
    grooveConfig: {
      phase: 3,
      category: 'syncopation',
      bpm: 92,
      bars: 4,
      swing: 0,
      keyLabel: 'A',
      feelLabel: 'straight',
      drumPattern: DRUM_BASIC_ROCK,
      bassSteps: [
        { step: 0, midi: 33, durationSteps: 2, kind: 'note', accent: true },
        { step: 2, midi: 33, durationSteps: 2, kind: 'note' },
        { step: 4, midi: 33, durationSteps: 2, kind: 'note' },
        { step: 6, midi: 33, durationSteps: 2, kind: 'note' },
        { step: 8, midi: 33, durationSteps: 2, kind: 'note' },
        { step: 10, midi: 33, durationSteps: 2, kind: 'note' },
        { step: 12, midi: 33, durationSteps: 2, kind: 'note' },
        { step: 14, midi: 33, durationSteps: 2, kind: 'note' },
      ],
      focusTip: 'Lock your right hand directly to the hi-hat 8th notes. Avoid galloping—every downbeat and "&" should be spaced identically.',
      focusTip_fr: 'Synchronisez votre main droite directement sur les croches du charleston. Évitez de galoper : chaque temps et « et » doivent être parfaitement égaux.',
      focusTip_es: 'Sincroniza tu mano derecha directamente con las corcheas del hi-hat. Evita galopar: cada pulso y contratiempo deben medir lo mismo.',
    },
  },
  {
    day: 12,
    title: 'Dotted Quarter + 8th (The Pop Pulse)',
    description: 'Master the 1 — & of 2 — 3 rhythm: the single most common syncopated bass groove in pop, rock, and R&B.',
    title_fr: 'Noire pointée + croche (Le pulse Pop)',
    description_fr: 'Maîtrisez le rythme 1 — « et » du 2 — 3 : la syncope de basse la plus utilisée en pop, rock et R&B.',
    title_es: 'Negra con puntillo + corchea (Pulso Pop)',
    description_es: 'Domina el ritmo 1 — «y» del 2 — 3: la síncopa de bajo más usada en pop, rock y R&B.',
    strings: [E_STR, A_STR],
    fretRange: [0, 5],
    grooveConfig: {
      phase: 3,
      category: 'syncopation',
      bpm: 94,
      bars: 4,
      swing: 0,
      keyLabel: 'E',
      feelLabel: 'straight',
      drumPattern: DRUM_POP_DOTTED,
      bassSteps: [
        { step: 0, midi: 28, durationSteps: 6, kind: 'note', accent: true }, // E1
        { step: 6, midi: 35, durationSteps: 2, kind: 'note' },               // B1
        { step: 8, midi: 28, durationSteps: 8, kind: 'note' },               // E1
      ],
      focusTip: 'Count "1-&-2-&-3" aloud. Your second note (B) lands right AFTER the Beat 2 snare—that offbeat push creates forward momentum.',
      focusTip_fr: 'Comptez « 1-et-2-et-3 ». Votre deuxième note (B) tombe juste APRÈS la caisse claire du 2 : c\'est cette poussée qui fait avancer le groove.',
      focusTip_es: 'Cuenta «1-y-2-y-3». Tu segunda nota (B) cae justo DESPUÉS de la caja del 2: ese empuje impulsa todo el groove.',
    },
  },
  {
    day: 13,
    title: 'Pushing the Beat (& of 4)',
    description: 'Anticipate the next bar by hitting the root early on the "&" of 4—giving the groove an irresistible lift.',
    title_fr: 'Anticiper le temps 1 (« et » du 4)',
    description_fr: 'Anticipez la mesure suivante en jouant la tonique sur le « et » du 4 pour donner un élan irrésistible.',
    title_es: 'Anticipar el tiempo 1 («y» del 4)',
    description_es: 'Anticipa el siguiente compás tocando la tónica en la «y» del 4 para darle empuje al groove.',
    strings: [E_STR, A_STR],
    fretRange: [0, 5],
    grooveConfig: {
      phase: 3,
      category: 'syncopation',
      bpm: 90,
      bars: 4,
      swing: 0,
      keyLabel: 'G',
      feelLabel: 'straight',
      drumPattern: DRUM_PUSH_4AND,
      bassSteps: [
        { step: 0, midi: 31, durationSteps: 6, kind: 'note', accent: true }, // G1
        { step: 8, midi: 38, durationSteps: 4, kind: 'note' },               // D2
        { step: 14, midi: 31, durationSteps: 2, kind: 'note', accent: true },// G1 push on 4&
      ],
      focusTip: 'Watch step 14 ("&" of 4) paired with the open hi-hat! Land that G cleanly right after the Beat 4 snare, then roll right into Beat 1.',
      focusTip_fr: 'Repérez le « et » du 4 (avec le charleston ouvert). Posez ce G juste après la caisse claire du 4 pour relancer le temps 1.',
      focusTip_es: 'Fíjate en la «y» del 4 (con el hi-hat abierto). Coloca ese G justo después de la caja del 4 para enlazar con el tiempo 1.',
    },
  },
  {
    day: 14,
    title: 'Double Syncopation Groove',
    description: 'Link both key syncopations—the "&" of 2 and the "&" of 4—into one flowing funk-soul line in D.',
    title_fr: 'Groove à double syncope',
    description_fr: 'Reliez les deux syncopes clés — le « et » du 2 et le « et » du 4 — dans une ligne soul fluide en D.',
    title_es: 'Groove de doble síncopa',
    description_es: 'Une las dos síncopas clave — la «y» del 2 y la «y» del 4 — en una línea soul fluida en D.',
    strings: [A_STR, D_STR],
    fretRange: [3, 7],
    grooveConfig: {
      phase: 3,
      category: 'syncopation',
      bpm: 92,
      bars: 4,
      swing: 0,
      keyLabel: 'D',
      feelLabel: 'straight',
      drumPattern: DRUM_MOTOWN,
      bassSteps: [
        { step: 0, midi: 38, durationSteps: 4, kind: 'note', accent: true }, // D2
        { step: 6, midi: 36, durationSteps: 2, kind: 'note' },               // C2 (b7)
        { step: 8, midi: 38, durationSteps: 2, kind: 'staccato' },           // D2
        { step: 10, midi: 33, durationSteps: 4, kind: 'note' },              // A1 (5th)
        { step: 14, midi: 36, durationSteps: 2, kind: 'note' },              // C2 push
      ],
      focusTip: 'Root (D), flat-7 (C), and low 5th (A) live right under one hand position (frets 3–5). Let the offbeat C notes bounce right off the snare.',
      focusTip_fr: 'Tonique (D), septième mineure (C) et quinte grave (A) tiennent dans une seule position (frettes 3–5). Faites rebondir les C sur les contretemps.',
      focusTip_es: 'Tónica (D), séptima menor (C) y quinta grave (A) caben en una sola posición (trastes 3–5). Haz rebotar los C en los contratiempos.',
    },
  },
  {
    day: 15,
    title: '16th-Note Subdivision Intro',
    description: 'Step into the 16th-note grid ("1-e-&-a") with tight bursts on Beat 1 and Beat 3 while staying relaxed.',
    title_fr: 'Introduction aux doubles-croches',
    description_fr: 'Entrez dans la grille en doubles-croches avec des attaques serrées sur les temps 1 et 3 tout en restant souple.',
    title_es: 'Introducción a las semicorcheas',
    description_es: 'Entra en la cuadrícula de semicorcheas con ataques precisos en los tiempos 1 y 3 manteniéndote relajado.',
    strings: [E_STR],
    fretRange: [0, 5],
    grooveConfig: {
      phase: 3,
      category: 'syncopation',
      bpm: 80,
      bars: 4,
      swing: 0,
      keyLabel: 'E',
      feelLabel: 'straight',
      drumPattern: DRUM_FUNK,
      bassSteps: [
        { step: 0, midi: 28, durationSteps: 2, kind: 'note', accent: true }, // 1
        { step: 2, midi: 28, durationSteps: 2, kind: 'staccato' },           // &
        { step: 7, midi: 28, durationSteps: 1, kind: 'staccato' },           // a of 2
        { step: 8, midi: 28, durationSteps: 2, kind: 'note' },               // 3
        { step: 10, midi: 31, durationSteps: 4, kind: 'note' },              // & of 3 (G)
      ],
      focusTip: 'Notice step 7—the "a" of 2! That 16th-note pickup right before Beat 3 is the heartbeat of funk and R&B bass.',
      focusTip_fr: 'Repérez la case 7 (la dernière double-croche du temps 2). Cette levée juste avant le temps 3 est le cœur du funk et du R&B.',
      focusTip_es: 'Fíjate en el paso 7 (la última semicorchea del tiempo 2). Ese impulso justo antes del tiempo 3 es el corazón del funk y el R&B.',
    },
  },

  // =========================================================================
  // PHASE 4: ARTICULATION, OCTAVES & GHOST NOTES (Days 16–20)
  // =========================================================================
  {
    day: 16,
    title: 'Disco & Pop Octave Bounce',
    description: 'Lock into the iconic four-on-the-floor disco groove: low G on every downbeat, high G octave on every "&".',
    title_fr: 'Octaves Disco & Pop',
    description_fr: 'Calez-vous sur le célèbre groove disco : G grave sur chaque temps, G octave sur chaque « et ».',
    title_es: 'Rebote de octavas Disco y Pop',
    description_es: 'Encaja en el icónico groove disco: G grave en cada tiempo y su octava aguda en cada «y».',
    strings: [E_STR, D_STR],
    fretRange: [3, 5],
    grooveConfig: {
      phase: 4,
      category: 'ghost',
      bpm: 100,
      bars: 4,
      swing: 0,
      keyLabel: 'G',
      feelLabel: 'straight',
      drumPattern: DRUM_DISCO,
      bassSteps: [
        { step: 0, midi: 31, durationSteps: 2, kind: 'staccato', accent: true }, // G1
        { step: 2, midi: 43, durationSteps: 2, kind: 'staccato' },               // G2
        { step: 4, midi: 31, durationSteps: 2, kind: 'staccato' },               // G1
        { step: 6, midi: 43, durationSteps: 2, kind: 'staccato' },               // G2
        { step: 8, midi: 31, durationSteps: 2, kind: 'staccato' },               // G1
        { step: 10, midi: 43, durationSteps: 2, kind: 'staccato' },              // G2
        { step: 12, midi: 31, durationSteps: 2, kind: 'staccato' },              // G1
        { step: 14, midi: 43, durationSteps: 2, kind: 'staccato' },              // G2
      ],
      focusTip: 'Lock your low G to the kick drum and your high octave G to the open hi-hat splash. Use index on E-fret 3 and pinky on D-fret 5.',
      focusTip_fr: 'Calez le G grave sur la grosse caisse et l\'octave sur l\'ouverture du charleston. Index corde E frette 3, auriculaire corde D frette 5.',
      focusTip_es: 'Alinea el G grave con el bombo y la octava aguda con el hi-hat abierto. Índice en cuerda E traste 3 y meñique en cuerda D traste 5.',
    },
  },
  {
    day: 17,
    title: 'First Ghost Notes (Dead Notes)',
    description: 'Add a muted percussive ghost note ("X") on the "&" of 2 to launch into Beat 3 with funk attitude.',
    title_fr: 'Premières notes fantômes (Ghost Notes)',
    description_fr: 'Ajoutez une note fantôme étouffée (« X ») sur le « et » du 2 pour propulser le temps 3.',
    title_es: 'Primeras notas fantasma (Ghost Notes)',
    description_es: 'Añade una nota fantasma muteada («X») en la «y» del 2 para lanzar el tiempo 3 con actitud funk.',
    strings: [E_STR],
    fretRange: [0, 5],
    grooveConfig: {
      phase: 4,
      category: 'ghost',
      bpm: 88,
      bars: 4,
      swing: 0,
      keyLabel: 'E',
      feelLabel: 'straight',
      drumPattern: DRUM_BASIC_ROCK,
      bassSteps: [
        { step: 0, midi: 28, durationSteps: 4, kind: 'note', accent: true },
        { step: 6, midi: 28, durationSteps: 1, kind: 'ghost' }, // X muted thump
        { step: 8, midi: 28, durationSteps: 4, kind: 'note' },
        { step: 14, midi: 28, durationSteps: 1, kind: 'ghost' }, // X muted thump
      ],
      focusTip: 'For a ghost note (X), lightly rest your fretting fingers across the strings WITHOUT pressing down to the fret, and pluck firmly for a percussive "thump".',
      focusTip_fr: 'Pour une note fantôme (X), posez délicatement vos doigts main gauche sur la corde SANS appuyer sur la frette, puis attaquez franchement pour un « poc » percussif.',
      focusTip_es: 'Para una nota fantasma (X), apoya suavemente los dedos de la mano izquierda sobre la cuerda SIN presionar el traste y pulsa firme para un golpe percusivo.',
    },
  },
  {
    day: 18,
    title: '16th-Note Ghost-Note Pocket',
    description: 'Use a muted 16th-note ghost right before Beat 3 and Beat 4 to make a simple A groove feel effortlessly funky.',
    title_fr: 'Pocket funk en doubles-croches fantômes',
    description_fr: 'Placez une note fantôme en double-croche juste avant les temps 3 et 4 pour un groove funk naturel.',
    title_es: 'Pocket funk con fantasmas en semicorcheas',
    description_es: 'Coloca una nota fantasma justo antes de los tiempos 3 y 4 para dar un toque funk natural.',
    strings: [E_STR, A_STR],
    fretRange: [3, 5],
    grooveConfig: {
      phase: 4,
      category: 'ghost',
      bpm: 86,
      bars: 4,
      swing: 0,
      keyLabel: 'A',
      feelLabel: 'straight',
      drumPattern: DRUM_FUNK,
      bassSteps: [
        { step: 0, midi: 33, durationSteps: 3, kind: 'note', accent: true }, // A1
        { step: 6, midi: 33, durationSteps: 1, kind: 'ghost' },              // X
        { step: 7, midi: 31, durationSteps: 1, kind: 'staccato' },           // G1 (b7)
        { step: 8, midi: 33, durationSteps: 2, kind: 'note' },               // A1
        { step: 10, midi: 33, durationSteps: 1, kind: 'ghost' },             // X
        { step: 14, midi: 31, durationSteps: 2, kind: 'staccato' },          // G1
      ],
      focusTip: 'Think of ghost notes as your own built-in snare drum. Keep the muted thump crisp so the pitched G → A resolution pops.',
      focusTip_fr: 'Voyez les notes fantômes comme votre propre percussion. Gardez l\'étouffé sec pour faire ressortir la résolution G → A.',
      focusTip_es: 'Piensa en las notas fantasma como tu propia percusión. Mantén el muteo seco para que destaque la resolución G → A.',
    },
  },
  {
    day: 19,
    title: 'Octave + Ghost Funk Machine',
    description: 'Weave root, muted ghost thump, and snappy high octave together in a tight E-funk pocket.',
    title_fr: 'Machine Funk : Octaves & Ghost Notes',
    description_fr: 'Tissez tonique, note fantôme étouffée et octave aiguë dans un pocket funk serré en E.',
    title_es: 'Máquina Funk: Octavas y Fantasmas',
    description_es: 'Combina tónica, golpe fantasma muteado y octava aguda en un pocket funk preciso en E.',
    strings: [E_STR, D_STR],
    fretRange: [0, 5],
    grooveConfig: {
      phase: 4,
      category: 'ghost',
      bpm: 90,
      bars: 4,
      swing: 0,
      keyLabel: 'E',
      feelLabel: 'straight',
      drumPattern: DRUM_FUNK,
      bassSteps: [
        { step: 0, midi: 28, durationSteps: 2, kind: 'staccato', accent: true }, // E1
        { step: 3, midi: 28, durationSteps: 1, kind: 'ghost' },                  // X
        { step: 6, midi: 40, durationSteps: 2, kind: 'staccato' },               // E2 octave
        { step: 8, midi: 28, durationSteps: 2, kind: 'note' },                   // E1
        { step: 10, midi: 38, durationSteps: 2, kind: 'staccato' },              // D2 (b7)
        { step: 14, midi: 40, durationSteps: 2, kind: 'staccato' },              // E2 octave
      ],
      focusTip: 'Use open E for the heavy downbeats, fret 2 on D-string for the high E octave, and open D for the funky flat-7.',
      focusTip_fr: 'Jouez E à vide sur les appuis graves, corde D frette 2 pour l\'octave E, et D à vide pour la septième mineure funk.',
      focusTip_es: 'Usa E al aire para los graves, cuerda D traste 2 para la octava E, y D al aire para la séptima menor funk.',
    },
  },
  {
    day: 20,
    title: 'Chromatic Approach into Beat 1',
    description: 'Walk chromatically into the root on Beat 1 (G → G# → A) so every bar resolves with magnetic gravity.',
    title_fr: 'Approche chromatique vers le temps 1',
    description_fr: 'Approchez la tonique chromatiquement sur le temps 1 (G → G# → A) pour donner une gravité irrésistible.',
    title_es: 'Aproximación cromática al tiempo 1',
    description_es: 'Acércate cromáticamente a la tónica en el tiempo 1 (G → G# → A) para que cada compás resuelva con fuerza.',
    strings: [E_STR, A_STR],
    fretRange: [3, 7],
    grooveConfig: {
      phase: 4,
      category: 'ghost',
      bpm: 92,
      bars: 4,
      swing: 0,
      keyLabel: 'A',
      feelLabel: 'straight',
      drumPattern: DRUM_MOTOWN,
      bassSteps: [
        { step: 0, midi: 33, durationSteps: 6, kind: 'note', accent: true }, // A1
        { step: 6, midi: 40, durationSteps: 2, kind: 'note' },               // E2 (5th)
        { step: 8, midi: 33, durationSteps: 4, kind: 'note' },               // A1
        { step: 12, midi: 31, durationSteps: 2, kind: 'note' },              // G1
        { step: 14, midi: 32, durationSteps: 2, kind: 'note' },              // G#1 -> resolves to A1
      ],
      focusTip: 'Frets 3 → 4 → 5 on the E string (G → G# → A). That half-step climb on Beat 4 pulls the entire band right into Beat 1.',
      focusTip_fr: 'Frettes 3 → 4 → 5 sur la corde E (G → G# → A). Cette montée par demi-ton sur le temps 4 ramène tout le groupe sur le temps 1.',
      focusTip_es: 'Trastes 3 → 4 → 5 en la cuerda E (G → G# → A). Esa subida cromática en el tiempo 4 atrae a toda la banda hacia el tiempo 1.',
    },
  },

  // =========================================================================
  // PHASE 5: ICONIC GROOVE STYLES (Days 21–25)
  // =========================================================================
  {
    day: 21,
    title: 'Style: Driving Rock & Indie',
    description: 'Lock into an energetic 8th-note rock groove moving cleanly across E, G, and A with zero timing drift.',
    title_fr: 'Style : Rock & Indie énergique',
    description_fr: 'Ancrez un groove rock dynamique en croches reliant E, G et A sans jamais dériver du tempo.',
    title_es: 'Estilo: Rock e Indie potente',
    description_es: 'Clava un groove rock en corcheas recorriendo E, G y A con máxima precisión.',
    strings: [E_STR, A_STR],
    fretRange: [0, 5],
    grooveConfig: {
      phase: 5,
      category: 'style',
      bpm: 104,
      bars: 4,
      swing: 0,
      keyLabel: 'E',
      feelLabel: 'straight',
      drumPattern: DRUM_KICK_PUSH,
      bassSteps: [
        { step: 0, midi: 28, durationSteps: 2, kind: 'note', accent: true }, // E1
        { step: 2, midi: 28, durationSteps: 2, kind: 'note' },
        { step: 4, midi: 28, durationSteps: 2, kind: 'note' },
        { step: 6, midi: 28, durationSteps: 2, kind: 'note' },
        { step: 8, midi: 31, durationSteps: 2, kind: 'note', accent: true }, // G1
        { step: 10, midi: 31, durationSteps: 2, kind: 'note' },
        { step: 12, midi: 33, durationSteps: 2, kind: 'note', accent: true }, // A1
        { step: 14, midi: 33, durationSteps: 2, kind: 'note' },
      ],
      focusTip: 'Keep every 8th note fat and connected (legato). In rock, slight accents on the chord changes (beats 1, 3, and 4) make the line sound huge.',
      focusTip_fr: 'Gardez chaque croche pleine et liée. En rock, accentuer légèrement les changements de note (temps 1, 3 et 4) donne toute l\'ampleur au son.',
      focusTip_es: 'Mantén cada corchea llena y conectada. En rock, acentuar suavemente los cambios de nota (tiempos 1, 3 y 4) hace que la línea suene enorme.',
    },
  },
  {
    day: 22,
    title: 'Style: Classic Motown & Soul',
    description: 'Channel classic 60s Detroit soul with syncopated root–3rd–5th–6th bounce in G major.',
    title_fr: 'Style : Motown & Soul classique',
    description_fr: 'Retrouvez l\'esprit soul des années 60 avec un rebond syncopé tonique–tierce–quinte–sixte en G majeur.',
    title_es: 'Estilo: Motown y Soul clásico',
    description_es: 'Captura el alma del soul clásico con un rebote sincopado de tónica–tercera–quinta–sexta en G mayor.',
    strings: [E_STR, A_STR, D_STR],
    fretRange: [2, 5],
    grooveConfig: {
      phase: 5,
      category: 'style',
      bpm: 98,
      bars: 4,
      swing: 0,
      keyLabel: 'G',
      feelLabel: 'straight',
      drumPattern: DRUM_MOTOWN,
      bassSteps: [
        { step: 0, midi: 31, durationSteps: 4, kind: 'note', accent: true }, // G1
        { step: 6, midi: 35, durationSteps: 2, kind: 'note' },               // B1 (3rd)
        { step: 8, midi: 38, durationSteps: 2, kind: 'note' },               // D2 (5th)
        { step: 10, midi: 40, durationSteps: 4, kind: 'note' },              // E2 (6th)
        { step: 14, midi: 38, durationSteps: 2, kind: 'staccato' },          // D2
      ],
      focusTip: 'Play warmly near the neck pickup for that vintage round Motown tone. Let the "&" of 2 (B) and "&" of 3 (E) dance around the snare.',
      focusTip_fr: 'Attaquez près du manche pour un son Motown rond et chaud. Laissez les contretemps (B et E) danser autour de la caisse claire.',
      focusTip_es: 'Pulsa cerca del mástil para un tono Motown cálido y redondo. Deja que los contratiempos (B y E) bailen alrededor de la caja.',
    },
  },
  {
    day: 23,
    title: 'Style: Funk "On the One"',
    description: 'Slam Beat 1 in E minor, ghost the pocket, and syncopate with b7 (D) and high octave E.',
    title_fr: 'Style : Funk « Sur le Temps 1 »',
    description_fr: 'Ancrez le temps 1 en E mineur, ajoutez une ghost note et syncopez avec la 7e mineure (D) et l\'octave.',
    title_es: 'Estilo: Funk «En el Uno»',
    description_es: 'Clava el tiempo 1 en E menor, mete una nota fantasma y sincopa con la 7ª menor (D) y la octava.',
    strings: [E_STR, A_STR, D_STR],
    fretRange: [0, 7],
    grooveConfig: {
      phase: 5,
      category: 'style',
      bpm: 96,
      bars: 4,
      swing: 0,
      keyLabel: 'E',
      feelLabel: 'straight',
      drumPattern: DRUM_FUNK,
      bassSteps: [
        { step: 0, midi: 28, durationSteps: 3, kind: 'note', accent: true }, // E1 ON THE ONE!
        { step: 6, midi: 28, durationSteps: 1, kind: 'ghost' },              // X
        { step: 7, midi: 38, durationSteps: 1, kind: 'staccato' },           // D2
        { step: 8, midi: 40, durationSteps: 2, kind: 'staccato' },           // E2
        { step: 10, midi: 31, durationSteps: 2, kind: 'staccato' },          // G1 (b3)
        { step: 14, midi: 33, durationSteps: 2, kind: 'staccato' },          // A1 (4th)
      ],
      focusTip: 'James Brown\'s rule of funk: whatever you play in the bar, ALWAYS come home hard and clean on Beat 1.',
      focusTip_fr: 'La règle d\'or du funk (James Brown) : quoi que vous fassiez dans la mesure, retombez TOUJOURS fort et propre sur le temps 1.',
      focusTip_es: 'La regla de oro del funk (James Brown): pase lo que pase en el compás, vuelve SIEMPRE fuerte y limpio al tiempo 1.',
    },
  },
  {
    day: 24,
    title: 'Style: Blues Shuffle Swing',
    description: 'Switch from straight 8ths to a rolled triplet shuffle feel with a classic root–3rd–5th–6th blues groove in A.',
    title_fr: 'Style : Shuffle Blues (ternaire)',
    description_fr: 'Passez au balancement ternaire (shuffle) avec un groove blues classique tonique–tierce–quinte–sixte en A.',
    title_es: 'Estilo: Shuffle de Blues (swing)',
    description_es: 'Cambia al balanceo ternario (shuffle) con un clásico groove de blues tónica–tercera–quinta–sexta en A.',
    strings: [E_STR, A_STR, D_STR],
    fretRange: [2, 7],
    grooveConfig: {
      phase: 5,
      category: 'style',
      bpm: 94,
      bars: 4,
      swing: 0.33,
      keyLabel: 'A',
      feelLabel: 'swing',
      drumPattern: DRUM_SHUFFLE,
      bassSteps: [
        { step: 0, midi: 33, durationSteps: 2, kind: 'note', accent: true }, // A1
        { step: 2, midi: 33, durationSteps: 2, kind: 'note' },               // A1 (swung)
        { step: 4, midi: 37, durationSteps: 2, kind: 'note' },               // C#2 (3rd)
        { step: 6, midi: 37, durationSteps: 2, kind: 'note' },               // C#2 (swung)
        { step: 8, midi: 40, durationSteps: 2, kind: 'note' },               // E2 (5th)
        { step: 10, midi: 40, durationSteps: 2, kind: 'note' },              // E2 (swung)
        { step: 12, midi: 42, durationSteps: 2, kind: 'note' },              // F#2 (6th)
        { step: 14, midi: 40, durationSteps: 2, kind: 'note' },              // E2 (swung)
      ],
      focusTip: 'Feel the rolling "LONG-short, LONG-short" triplet lilt of the swung hi-hat. Don\'t rush the offbeat—lean back slightly into the shuffle.',
      focusTip_fr: 'Ressentez le balancement « LONG-court, LONG-court » du charleston ternaire. Ne pressez pas les contretemps : détendez-vous dans le shuffle.',
      focusTip_es: 'Siente el balanceo «LARGO-corto, LARGO-corto» del hi-hat en swing. No apresures los contratiempos; relájate dentro del shuffle.',
    },
  },
  {
    day: 25,
    title: 'Style: Reggae One-Drop Space',
    description: 'Leave Beat 1 completely empty and drop deep, heavy low-end notes in D minor right around Beat 2 and Beat 3.',
    title_fr: 'Style : Reggae One-Drop',
    description_fr: 'Laissez le temps 1 totalement vide et posez des basses profondes en D mineur autour des temps 2 et 3.',
    title_es: 'Estilo: Reggae One-Drop',
    description_es: 'Deja el tiempo 1 totalmente vacío y coloca graves profundos en D menor alrededor de los tiempos 2 y 3.',
    strings: [A_STR, D_STR],
    fretRange: [3, 7],
    grooveConfig: {
      phase: 5,
      category: 'style',
      bpm: 78,
      bars: 4,
      swing: 0.22,
      keyLabel: 'Dm',
      feelLabel: 'swing',
      drumPattern: DRUM_REGGAE,
      bassSteps: [
        { step: 4, midi: 38, durationSteps: 2, kind: 'note', accent: true }, // D2 on Beat 2!
        { step: 6, midi: 38, durationSteps: 2, kind: 'staccato' },           // D2
        { step: 8, midi: 41, durationSteps: 4, kind: 'note', accent: true }, // F2 on Beat 3 (One Drop!)
        { step: 12, midi: 33, durationSteps: 2, kind: 'note' },              // A1
      ],
      focusTip: 'In Reggae "One-Drop", the kick and snare both drop on Beat 3 while Beat 1 stays silent. Trust the space—that silence makes the bass feel massive.',
      focusTip_fr: 'Dans le Reggae « One-Drop », grosse caisse et caisse claire tombent ensemble sur le temps 3 tandis que le temps 1 reste vide. Faites confiance au silence !',
      focusTip_es: 'En el Reggae «One-Drop», bombo y caja caen juntos en el tiempo 3 mientras el tiempo 1 queda en silencio. Confía en ese espacio.',
    },
  },

  // =========================================================================
  // PHASE 6: INTERNAL CLOCK & GROOVE LABS (Days 26–30)
  // =========================================================================
  {
    day: 26,
    title: 'Gap Click: 1-Bar Silent Pocket',
    description: 'Drums play Bars 1 & 2, vanish completely on Bar 3, and return on Bar 4. Hold the groove and nail the return!',
    title_fr: 'Gap Click : 1 mesure sans batterie',
    description_fr: 'La batterie joue mesures 1 et 2, disparaît totalement mesure 3, puis revient mesure 4. Tenez le tempo !',
    title_es: 'Gap Click: 1 compás en silencio',
    description_es: 'La batería suena en compases 1 y 2, desaparece en el compás 3 y vuelve en el 4. ¡Mantén el pulso!',
    strings: [E_STR],
    fretRange: [0, 5],
    grooveConfig: {
      phase: 6,
      category: 'lab',
      bpm: 88,
      bars: 4,
      swing: 0,
      keyLabel: 'E',
      feelLabel: 'straight',
      dropoutBar: 2, // Bar 3 is completely silent!
      drumPattern: DRUM_BASIC_ROCK,
      bassSteps: [
        { step: 0, midi: 28, durationSteps: 4, kind: 'note', accent: true },
        { step: 4, midi: 28, durationSteps: 4, kind: 'note' },
        { step: 8, midi: 28, durationSteps: 4, kind: 'note' },
        { step: 12, midi: 28, durationSteps: 4, kind: 'note' },
      ],
      focusTip: 'The Gap Click is the #1 pro bassist drill for internal time. Tap your foot and count 8th notes silently through Bar 3 so Bar 4 Beat 1 lands dead-center.',
      focusTip_fr: 'Le « Gap Click » est l\'exercice n°1 des pros pour le sens du temps. Gardez la pulsation dans le pied pendant la mesure 3 pour retomber pile sur le temps 1 de la mesure 4.',
      focusTip_es: 'El «Gap Click» es el ejercicio nº1 de los profesionales para el tiempo interno. Lleva el pulso con el pie en el compás 3 para aterrizar exacto en el compás 4.',
    },
  },
  {
    day: 27,
    title: 'Gap Click: Syncopated Groove',
    description: 'Keep the dotted-quarter syncopation locked through a silent Bar 3 without rushing the offbeat.',
    title_fr: 'Gap Click : Groove syncopé',
    description_fr: 'Maintenez la syncope noire pointée + croche pendant une mesure 3 silencieuse sans accélérer.',
    title_es: 'Gap Click: Groove sincopado',
    description_es: 'Mantén la síncopa de negra con puntillo durante el compás 3 en silencio sin acelerar.',
    strings: [E_STR, A_STR],
    fretRange: [0, 5],
    grooveConfig: {
      phase: 6,
      category: 'lab',
      bpm: 90,
      bars: 4,
      swing: 0,
      keyLabel: 'G',
      feelLabel: 'straight',
      dropoutBar: 2,
      drumPattern: DRUM_POP_DOTTED,
      bassSteps: [
        { step: 0, midi: 31, durationSteps: 6, kind: 'note', accent: true }, // G1
        { step: 6, midi: 38, durationSteps: 2, kind: 'note' },               // D2
        { step: 8, midi: 31, durationSteps: 4, kind: 'note' },               // G1
        { step: 14, midi: 38, durationSteps: 2, kind: 'staccato' },          // D2 push
      ],
      focusTip: 'When drums drop out, most players speed up on syncopated offbeats. Breathe out on Bar 3 and keep the space wide.',
      focusTip_fr: 'Quand la batterie s\'arrête, on a tendance à accélérer sur les contretemps. Respirez calmement mesure 3 et gardez l\'espace large.',
      focusTip_es: 'Cuando la batería se silencia, solemos acelerar en los contratiempos. Respira tranquilo en el compás 3 y mantén el espacio amplio.',
    },
  },
  {
    day: 28,
    title: 'Groove Lab: Deep R&B Pocket (76 BPM)',
    description: 'Slow tempos expose every timing flaw. Sit deep and relaxed in a 76 BPM neo-soul pocket in D minor.',
    title_fr: 'Labo Groove : Pocket R&B lent (76 BPM)',
    description_fr: 'Les tempos lents révèlent tout. Installez-vous au fond du temps dans un pocket neo-soul à 76 BPM en D mineur.',
    title_es: 'Lab de Groove: Pocket R&B lento (76 BPM)',
    description_es: 'Los tempos lentos exponen cada detalle. Siéntate profundo y relajado en un pocket neo-soul a 76 BPM en D menor.',
    strings: [A_STR, D_STR],
    fretRange: [3, 7],
    grooveConfig: {
      phase: 6,
      category: 'lab',
      bpm: 76,
      bars: 4,
      swing: 0,
      keyLabel: 'Dm',
      feelLabel: 'straight',
      drumPattern: DRUM_RNB_DEEP,
      bassSteps: [
        { step: 0, midi: 38, durationSteps: 4, kind: 'note', accent: true }, // D2
        { step: 6, midi: 36, durationSteps: 2, kind: 'note' },               // C2
        { step: 10, midi: 33, durationSteps: 2, kind: 'note' },              // A1
        { step: 11, midi: 33, durationSteps: 1, kind: 'ghost' },             // X
        { step: 14, midi: 36, durationSteps: 2, kind: 'staccato' },          // C2
      ],
      focusTip: 'At 76 BPM, count 16th notes in your head ("1-e-&-a") so you never rush early into Beat 2 or Beat 4. Fat, warm notes win here.',
      focusTip_fr: 'À 76 BPM, subdivisez mentalement en doubles-croches pour ne jamais anticiper les temps 2 et 4. Privilégiez un son rond et posé.',
      focusTip_es: 'A 76 BPM, subdivide mentalmente en semicorcheas para no adelantarte a los tiempos 2 y 4. Aquí ganan las notas cálidas y firmes.',
    },
  },
  {
    day: 29,
    title: 'Groove Lab: Up-Tempo Funk (108 BPM)',
    description: 'Test your right-hand stamina and precision at 108 BPM with octaves, ghost notes, and tight syncopation in A.',
    title_fr: 'Labo Groove : Funk rapide (108 BPM)',
    description_fr: 'Testez l\'endurance et la précision de votre main droite à 108 BPM avec octaves, ghost notes et syncopes en A.',
    title_es: 'Lab de Groove: Funk rápido (108 BPM)',
    description_es: 'Pon a prueba la resistencia y precisión de tu mano derecha a 108 BPM con octavas, fantasmas y síncopas en A.',
    strings: [E_STR, A_STR, D_STR],
    fretRange: [3, 7],
    grooveConfig: {
      phase: 6,
      category: 'lab',
      bpm: 108,
      bars: 4,
      swing: 0,
      keyLabel: 'A',
      feelLabel: 'straight',
      drumPattern: DRUM_FUNK,
      bassSteps: [
        { step: 0, midi: 33, durationSteps: 2, kind: 'staccato', accent: true }, // A1
        { step: 3, midi: 33, durationSteps: 1, kind: 'ghost' },                  // X
        { step: 6, midi: 45, durationSteps: 2, kind: 'staccato' },               // A2 octave
        { step: 8, midi: 33, durationSteps: 2, kind: 'staccato' },               // A1
        { step: 10, midi: 31, durationSteps: 2, kind: 'staccato' },              // G1 (b7)
        { step: 14, midi: 40, durationSteps: 2, kind: 'staccato' },              // E2 (5th)
      ],
      focusTip: 'At fast tempos, play LIGHTER—not harder! Keep your plucking fingers close to the strings and let the amp do the work.',
      focusTip_fr: 'À tempo rapide, jouez PLUS LÉGER, pas plus fort ! Gardez les doigts près des cordes pour gagner en vélocité et en précision.',
      focusTip_es: 'En tempos rápidos, toca MÁS SUAVE, no más fuerte. Mantén los dedos cerca de las cuerdas para ganar control y precisión.',
    },
  },
  {
    day: 30,
    title: 'Master Groove Challenge',
    description: 'The final pocket test: 4 bars of syncopated funk-soul with octaves, ghost notes, AND a silent Bar 3 drum dropout.',
    title_fr: 'Défi final : Maître du Groove',
    description_fr: 'Le test ultime : 4 mesures de funk-soul syncopé avec octaves, ghost notes ET une mesure 3 sans batterie.',
    title_es: 'Desafío final: Maestro del Groove',
    description_es: 'La prueba definitiva: 4 compases de funk-soul sincopado con octavas, fantasmas Y compás 3 sin batería.',
    strings: [E_STR, A_STR, D_STR, G_STR],
    fretRange: [0, 7],
    grooveConfig: {
      phase: 6,
      category: 'lab',
      bpm: 96,
      bars: 4,
      swing: 0,
      keyLabel: 'E',
      feelLabel: 'straight',
      dropoutBar: 2, // Silent Bar 3!
      drumPattern: DRUM_FUNK,
      bassSteps: [
        { step: 0, midi: 28, durationSteps: 2, kind: 'note', accent: true }, // E1
        { step: 6, midi: 28, durationSteps: 1, kind: 'ghost' },              // X
        { step: 7, midi: 38, durationSteps: 1, kind: 'staccato' },           // D2
        { step: 8, midi: 40, durationSteps: 2, kind: 'staccato' },           // E2
        { step: 10, midi: 35, durationSteps: 2, kind: 'staccato' },          // B1 (5th)
        { step: 14, midi: 31, durationSteps: 2, kind: 'note' },              // G1 -> resolves to E1
      ],
      focusTip: 'Everything comes together here: kick lock, space around the snare, 16th ghost note, octave bounce, and holding your own internal clock through Bar 3.',
      focusTip_fr: 'Tout se rejoint ici : verrouillage grosse caisse, silences, note fantôme, octave et horloge interne solide pendant la mesure 3.',
      focusTip_es: 'Aquí se une todo: encaje con el bombo, espacios, nota fantasma, octava y reloj interno firme durante el compás 3.',
    },
  },
];
