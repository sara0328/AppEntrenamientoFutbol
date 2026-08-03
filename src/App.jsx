import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import {
  Dumbbell, CircleDot, Video, Brain, HeartPulse, Users, Home, BookOpen,
  Calendar as CalendarIcon, MessageCircle, User, Trophy, Flame, Star, Award,
  TrendingUp, Camera, X, Plus, Search, ChevronDown, ChevronUp, Check, Clock,
  AlertTriangle, Target, Gauge, Moon, Info, Send, Loader2, Sparkles, Shield, Sunrise,
  Pencil, Trash2, StickyNote, Save,
} from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

// ============ PALETTE ============
const C = {
  bg: "#FFFFFF", panel: "#F7F8FA", panelSoft: "#EAF1FF", line: "#E4E7EC",
  chalk: "#12151A", chalkSoft: "#6B7280", gold: "#2F6FED", goldSoft: "#DCE8FF",
  danger: "#DC2626",
};

// ============ STORAGE KEYS ============
const K = {
  profile: "andres-profile-v1",
  progress: "andres-plan-progress-v3",
  club: "andres-club-log-v1",
  stats: "andres-stats-log-v1",
  objectives: "andres-objectives-v1",
  gamification: "andres-gamification-v1",
  coachChat: "andres-coach-chat-v1",
  activity: "andres-activity-dates-v1",
  lastLogDefaults: "andres-last-log-defaults-v1",
  customSessions: "andres-custom-sessions-v1",
  notes: "andres-notes-v1",
  customCategories: "andres-custom-categories-v1",
  customSessionsList: "andres-custom-sessions-list-v1",
  weeklyPlan: "andres-weekly-plan-v1",
  extraHabits: "andres-extra-habits-v1",
  canteraChecks: "andres-cantera-checks-v1",
  targetDate: "andres-target-date-v1",
  rayoMatches: "andres-rayo-matches-v1",
};

const OBJECTIVES = [
  { id: "confianza", label: "Ganar confianza" },
  { id: "titular", label: "Ser titular" },
  { id: "cadeteE", label: "Subir al Cadete E" },
  { id: "cadeteD", label: "Subir al Cadete D" },
  { id: "preferente", label: "Llegar a Preferente" },
  { id: "autonomica", label: "Llegar a Autonómica" },
  { id: "honor", label: "Llegar a División de Honor" },
  { id: "juvenilA", label: "Llegar a Juvenil A" },
  { id: "cantera", label: "Fichar por cantera profesional" },
  { id: "debut", label: "Debutar profesionalmente" },
];

const BADGES = [
  { id: "b1", label: "Primer paso", icon: Star, cond: (g) => g.xp > 0 },
  { id: "b2", label: "Racha de 7 días", icon: Flame, cond: (g) => g.streak >= 7 },
  { id: "b3", label: "Racha de 30 días", icon: Flame, cond: (g) => g.streak >= 30 },
  { id: "b4", label: "Nivel 10", icon: Trophy, cond: (g) => g.level >= 10 },
  { id: "b5", label: "Nivel 25", icon: Trophy, cond: (g) => g.level >= 25 },
  { id: "b6", label: "50 sesiones", icon: Award, cond: (g) => g.sessionsDone >= 50 },
  { id: "b7", label: "Autocrítico", icon: Shield, cond: (g) => g.clubEntries >= 10 },
];

const RATINGS = [
  { v: "flojo", label: "😞 Flojo" }, { v: "normal", label: "😐 Normal" },
  { v: "bien", label: "🙂 Bien" }, { v: "top", label: "🔥 Top" },
];

// ============ GYM DATA (60-150 min, calentamiento fijo siempre) ============
const WARMUP = [
  "Bicicleta suave — 5-10 min",
  "Movilidad completa (cadera, tobillo, hombro) — 5 min",
  "Activación de glúteos (puente, banda) — 3 min",
  "Activación de tobillos (elevaciones, equilibrio) — 3 min",
  "Activación escapular (band pull-apart, Y-raise ligero) — 3 min",
  "Core de activación (plancha 2x20s, dead bug 2x8)",
];
const COOLDOWN = [
  "Movilidad general — 5 min",
  "Estiramiento de piernas y espalda — 5 min",
  "Respiración de cierre (4-4-6) — 3 min",
];

const GYM = [

  {
    id: "gym-rca-movilidad", day: "Antes de cada sesión de fuerza (oficial RC Alcobendas)", title: "Movilidad — plan oficial del club",
    dur: "10-12 min",
    objetivo: "Preparar cadera, tórax y tobillo antes de cualquier sesión de fuerza para reducir el riesgo de lesión.",
    items: [
      "Rotación de tronco — 8 por lado",
      "Rotación sentado — 18 reps",
      "Flexo-abducción de cadera — 8 por lado",
      "Rotación de tórax — 8 por lado",
      "Caída 90º de cadera — 8 por lado",
      "Movilidad de aductor — 8 por lado",
      "Camel-cat — 12 reps",
      "Rotación de cadera — 8 por lado",
      "Flexo-extensión de cadera — 6 por lado",
      "Movilidad de cadera — 8 por lado",
      "Movilidad de tobillo — 8 por lado",
      "Cadena posterior — 8 por lado",
    ],
    why: "Este es el bloque de movilidad exacto del plan de pretemporada de verano 26/27 del RC Alcobendas (PF Eduardo Sánchez) — pensado como calentamiento fijo antes de cualquier sesión de fuerza. IMPORTANTE (guía oficial del club): el propio documento recomienda 3-4 entrenamientos de gimnasio/carrera por semana, no más — esto puede sustituirse por otro deporte si hace falta, y las sesiones se pueden mover por temas de horario, pero siempre respetando el descanso entre ellas.",
    errors: "Saltarse este bloque para 'ir directo a la fuerza': está diseñado para preparar exactamente las articulaciones que se van a cargar después. Y no superar los 3-4 entrenamientos de esta parte física por semana — el propio plan del club lo marca como límite, no como mínimo a superar.",
    measure: "Completar los 12 ejercicios con rango de movimiento completo, sin dolor.",
    pro: "Documento oficial del club: OFFSEASON 26/27, Entrenamientos periodo de verano, Cadete-Juvenil, PF Eduardo Sánchez.",
  },
  {
    id: "gym-rca-core", day: "2-3x/semana (oficial RC Alcobendas)", title: "Core — plan oficial del club",
    dur: "15 min",
    objetivo: "Fortalecer el core de forma general como base para el resto del trabajo de fuerza.",
    items: [
      "Plancha estática — 2x30\"",
      "Abdominales — 2x20",
      "Plancha dinámica — 2x30\"",
      "Cuadrupedia isométrica — 2x30\"",
      "Abdominales con balón — 2x20",
      "Plancha lateral — 2x15 por lado",
      "Puente de glúteo — 2x10",
      "Plancha con toque de cadera — 2x10 por lado",
      "Oblicuos a 3 apoyos — 2x12 por lado",
      "Cucaracha — 2x20",
      "Superman — 2x20",
      "Oblicuos con bote de balón — 2x10 por lado",
    ],
    why: "Bloque de core oficial del club, pensado para 2 series de cada ejercicio — ideal para combinar con el día de carrera o como cierre de cualquier sesión de fuerza.",
    errors: "Hacerlo con prisa perdiendo la alineación de cadera en las planchas.",
    measure: "Mantener la técnica correcta en las 2 series completas de cada ejercicio.",
    pro: "Documento oficial del club: OFFSEASON 26/27, Entrenamientos periodo de verano, Cadete-Juvenil, PF Eduardo Sánchez.",
  },
  {
    id: "gym-rca-superior-sin", day: "Viernes (oficial RC Alcobendas)", title: "Fuerza tren superior — sin material",
    dur: "20-25 min",
    objetivo: "Ganar fuerza básica de tren superior sin depender de material de gimnasio.",
    items: [
      "Flexiones — 15-20 reps",
      "Flexión de hombro — 15 reps",
      "Remo bilateral — 12-15 reps",
      "Remo unilateral — 10-12 reps",
      "Aperturas — 10-12 reps",
      "Curl de bíceps — 15 reps",
      "Fondos de tríceps — 15 reps",
      "Repetir en 3-4 series cada ejercicio",
    ],
    why: "Versión sin material del bloque de tren superior del club — útil los días que no tienes acceso a gimnasio (verano, viajes, fin de semana fuera).",
    errors: "Restarle intensidad por no tener pesas: el fallo muscular con el propio peso corporal también genera estímulo real.",
    measure: "Series completadas manteniendo buena técnica en las 3-4 rondas.",
    pro: "Documento oficial del club: OFFSEASON 26/27, Entrenamientos periodo de verano, Cadete-Juvenil, PF Eduardo Sánchez.",
  },
  {
    id: "gym-rca-inferior-sin", day: "Lunes y Sábado (oficial RC Alcobendas)", title: "Fuerza tren inferior — sin material",
    dur: "20-25 min",
    objetivo: "Ganar fuerza básica de piernas sin material, incluyendo potencia de salto.",
    items: [
      "Zancada — 10 reps por lado",
      "Búlgara — 8 reps por lado",
      "Peso muerto a una pierna — 10 reps por lado",
      "Puente de glúteo — 8 reps por lado",
      "Elevación lateral de pierna — 8 reps por lado",
      "Salto a dos piernas — 10 reps",
      "Salto lateral a una pierna — 10 reps",
      "Repetir en 3-4 series cada ejercicio",
    ],
    why: "Versión sin material del bloque de tren inferior del club — la base de fuerza de piernas que se puede hacer en cualquier sitio, sin gimnasio.",
    errors: "Acelerar los saltos sin control de aterrizaje.",
    measure: "Series completadas manteniendo buena técnica en las 3-4 rondas.",
    pro: "Documento oficial del club: OFFSEASON 26/27, Entrenamientos periodo de verano, Cadete-Juvenil, PF Eduardo Sánchez.",
  },
  {
    id: "gym-rca-superior-con", day: "Viernes, en gimnasio (oficial RC Alcobendas)", title: "Fuerza tren superior — con material",
    dur: "35-40 min",
    objetivo: "Desarrollar fuerza de tren superior estructurada (empuje-tracción-complementario) con material.",
    items: [
      "PREP — Plancha dinámica — 2x10, tempo controlado",
      "PREP — Flexión de Spiderman — 2x10, tempo controlado",
      "E1 (empuje) — Press plano con mancuernas — 3x8-10, 2\" excéntrica / 1\" concéntrica",
      "E2 (empuje) — Apertura en poleas/peck deck — 3x12-15, 2\" excéntrica / 2\" concéntrica",
      "T1 (tracción) — Dominadas — 3x hasta el fallo (8-10 reps), concéntrica a máxima velocidad",
      "T2 (tracción) — Remo Gironda en máquina horizontal — 3x10-12, 2\" excéntrica / 1\" concéntrica",
      "C1 (complementario) — Extensión de tríceps en polea — 2x hasta el fallo (10-12 reps)",
      "C2 (complementario) — Curl con barra Z — 2x hasta el fallo (10-12 reps)",
    ],
    why: "Sesión de gimnasio real del club, estructurada en empuje-tracción-complementario con tempos específicos — este es el nivel de detalle que se usa en un plan de cantera profesional.",
    errors: "Saltarse los tiempos de tempo (excéntrica/concéntrica): son parte del estímulo, no un detalle opcional.",
    measure: "Cargas y reps alcanzadas por bloque, registradas semana a semana para ver progresión real.",
    pro: "Documento oficial del club: OFFSEASON 26/27, Entrenamientos periodo de verano, Cadete-Juvenil, PF Eduardo Sánchez.",
  },
  {
    id: "gym-rca-inferior-con", day: "Lunes, en gimnasio (oficial RC Alcobendas)", title: "Fuerza tren inferior — con material",
    dur: "35-40 min",
    objetivo: "Desarrollar fuerza de piernas por cadena anterior y posterior con material de gimnasio.",
    items: [
      "PREP — Sentadilla goblet — 2x10, 3\" bajada / 1\" subida",
      "PREP — Puente de isquio — 2x10, 2\" bajada / 1\" subida",
      "CA1 (cadena anterior) — Sentadilla con peso libre o multipower — 3x8, 2\" excéntrica / 1\" concéntrica",
      "CA2 (cadena anterior) — Extensión de cuádriceps — 2x15, 3\" excéntrica / 1\" concéntrica",
      "CP1 (cadena posterior) — Hip thrust — 3x8, 2\" excéntrica / 1\" concéntrica",
      "CP2 (cadena posterior) — Curl de isquios en máquina — 2x15, 2\" excéntrica / 1\" concéntrica",
      "C (complementario) — Gemelo en step o prensa — 2x15, 2\" excéntrica / 2\" concéntrica",
    ],
    why: "Sesión de gimnasio real del club, organizada por cadena anterior/posterior con tempos específicos — el nivel de estructura que usa un preparador físico de cantera de verdad.",
    errors: "Ir a fallo en la sentadilla sin buena técnica de base — con placas de crecimiento aún abiertas, prioriza siempre técnica sobre carga.",
    measure: "Cargas y reps alcanzadas por bloque, registradas semana a semana.",
    pro: "Documento oficial del club: OFFSEASON 26/27, Entrenamientos periodo de verano, Cadete-Juvenil, PF Eduardo Sánchez.",
  },
  {
    id: "gym-rca-carrera", day: "Miércoles (oficial RC Alcobendas)", title: "Trabajo de carrera",
    dur: "20-30 min (elige un bloque)",
    objetivo: "Mejorar capacidad aeróbica, intermitente y velocidad pura con trabajo de carrera estructurado.",
    items: [
      "Aeróbico 1: carrera continua ritmo medio-bajo — 20 min x2 series, 1 min recuperación",
      "Aeróbico 2: carrera continua ritmo medio-alto — 15 min x3 series, 1 min recuperación",
      "Intermitente 1: 1 min fuerte / 1 min suave — 12 min x4 series, 2 min recuperación",
      "Intermitente 2: 30s fuerte / 30s suave — 10 min x4 series, 2 min recuperación",
      "Sprints: 4x10m, 3x20m, 2x30m — más de 3 min de recuperación entre series",
    ],
    why: "El club recomienda elegir UN bloque por sesión (no todos el mismo día), alternando aeróbico e intermitente a lo largo de la semana para variar el estímulo.",
    errors: "Hacer siempre el mismo bloque; acortar la recuperación de los sprints (necesitan descanso casi completo para ser de calidad).",
    measure: "Sensación de esfuerzo (RPE) al final de cada bloque, comparada semana a semana.",
    pro: "Documento oficial del club: OFFSEASON 26/27, Entrenamientos periodo de verano, Cadete-Juvenil, PF Eduardo Sánchez.",
  },
  {
    id: "gym-inferior", day: "Lunes", title: "Tren inferior — fuerza y explosividad",
    dur: "80-90 min",
    objetivo: "Construir fuerza y explosividad de piernas de forma segura para un cuerpo en crecimiento.",
    warmup: WARMUP,
    items: [
      "Sentadilla goblet — 4x6", "Zancada búlgara — 3x8 por pierna",
      "Peso muerto rumano con mancuernas — 3x8", "Peso muerto rumano a una pierna — 3x6 por pierna",
      "Hip thrust — 3x8", "Step-up explosivo — 3x6 por pierna",
      "Elevación de talones — 3x15", "Saltos horizontales — 3x5",
      "Saltos laterales — 3x6 por lado", "Nordic curl asistido — 2x4",
      "Copenhagen plank — 3x15s", "Farmer walk — 3x25m", "Pallof press — 3x10",
      "Salto vertical con contramovimiento (test de potencia) — 3x3",
    ],
    cooldown: COOLDOWN,
    why: "Sustituimos barra pesada por mancuerna/peso corporal: mismo patrón de fuerza, sin cargar la columna en plena etapa de crecimiento.",
    errors: "Cargar peso antes de dominar la técnica; acortar rango en la sentadilla.",
    measure: "Vídeo de perfil: rodilla alineada con el pie.",
    musculos: "Cuádriceps, isquiotibiales, glúteo, gemelo, core anti-rotación.",
    transferencia: "Proteger balón, ganar duelos de pierna, arrancar más fuerte.",
    pro: "Los canteranos de La Masia y Ajax priorizan fuerza unilateral y control motor sobre carga máxima hasta bien entrada la adolescencia.",
  },
  {
    id: "gym-potencia", day: "Jueves", title: "Potencia y pliometría (dosis controlada)",
    dur: "60-70 min",
    objetivo: "Mejorar la capacidad de salto y el aterrizaje controlado sin acumular demasiado impacto.",
    warmup: WARMUP,
    items: [
      "Saltos al cajón bajo — 3x5", "Saltos horizontales — 3x5", "Skipping con salto — 3x5",
      "Salto a una pierna hacia delante — 3x5 por pierna", "Bounds — 2x15m",
      "Drop jump (escalón bajo) — 2x4", "Nordic curl — 2x4", "Copenhagen plank — 3x15s",
      "Plancha lateral — 3x25s", "Farmer walk — 2x25m", "Escalera de agilidad (frecuencia de pies) — 3x10m",
    ],
    cooldown: COOLDOWN,
    why: "Bajo volumen de impacto: el tendón a esta edad aún no tolera alto volumen. Prioridad: calidad de aterrizaje.",
    errors: "Aterrizar con la rodilla hacia dentro.",
    measure: "Vídeo lateral del aterrizaje + test 5-10-5 mensual.",
    musculos: "Tren inferior reactivo, core, tendón de Aquiles.",
    transferencia: "Ganar el primer salto en un córner, reaccionar más rápido tras perder el balón.",
    pro: "El modelo de Ajax mide la calidad de aterrizaje en vídeo antes de subir volumen de saltos.",
  },
  {
    id: "gym-superior", day: "Miércoles", title: "Tren superior — fuerza funcional",
    dur: "75-85 min",
    objetivo: "Fortalecer espalda y estabilidad de hombro para aguantar contacto sin ganar volumen innecesario.",
    warmup: WARMUP,
    items: [
      "Jalón al pecho — 3x10", "Remo unilateral con mancuerna — 3x10 por lado",
      "Face pull con banda — 3x15", "Press inclinado con mancuernas (ligero) — 3x8-10",
      "Press militar con mancuernas (ligero) — 3x10", "Y-raises — 3x12",
      "Farmer walk — 3x25m", "Dead hang — 2x20-30s", "Isométricos de cuello — 3x20s por dirección",
      "Pallof press — 3x10", "Plancha — 3x30s", "Rotación externa de hombro con banda — 3x15",
    ],
    cooldown: COOLDOWN,
    why: "El tren superior de un mediocentro sirve para aguantar contacto, no para ganar volumen muscular.",
    errors: "Arquear la espalda en el press; balancear el cuerpo al remar.",
    measure: "Segundos sostenidos en dead hang y farmer walk cada mes.",
    musculos: "Dorsal, deltoides posterior, core, flexores de antebrazo.",
    transferencia: "Aguantar empujones de espaldas, ganar duelos aéreos.",
    pro: "Sporting CP trabaja estabilidad de hombro y cuello en cadetes antes que hipertrofia.",
  },
  {
    id: "gym-combinada", day: "1x/semana (si no hay partido)", title: "Combinada — cuerpo completo",
    dur: "90-100 min",
    objetivo: "Mantener todos los patrones de fuerza básicos en una sola sesión corta cuando hay poco tiempo.",
    warmup: WARMUP,
    items: [
      "Sentadilla goblet — 3x6", "Remo unilateral — 3x8 por lado", "Zancada búlgara — 3x6 por pierna",
      "Pallof press — 3x10", "Plancha lateral — 3x30s", "Bird dog — 3x10 por lado",
      "Suitcase carry — 3x20m por lado", "Nordic curl — 2x4", "Copenhagen plank — 2x15s",
      "Sprint 10m — 4 reps",
    ],
    cooldown: COOLDOWN,
    why: "Sesión de mantenimiento cuando hay poco tiempo: toca todos los patrones sin sumar fatiga extra antes de partido.",
    errors: "Alargarla más de 100 min: pierde el sentido de sesión de mantenimiento.",
    measure: "Completar manteniendo técnica limpia.",
    musculos: "Cuerpo completo.",
    transferencia: "Base general para sostener el nivel toda la temporada.",
    pro: "Muchas academias usan una sesión 'full body' semanal de mantenimiento en categorías de formación.",
  },
  {
    id: "gym-elite", day: "Opcional, cada 10-14 días", title: "Sesión élite — rendimiento atlético completo",
    dur: "100-110 min",
    objetivo: "Medir progreso real de fuerza-velocidad cada 10-14 días con los ejercicios de mayor transferencia.",
    warmup: WARMUP,
    items: [
      "Sentadilla goblet — 4x6", "Peso muerto rumano a una pierna — 3x6 por pierna",
      "Remo unilateral con mancuerna — 3x10 por lado", "Hip thrust — 3x8",
      "Salto horizontal (test de distancia) — 3x3", "Salto a una pierna hacia delante — 3x5 por pierna",
      "Zancada búlgara con salto (versión avanzada, solo con buena técnica de base) — 2x6 por pierna",
      "Farmer walk — 3x25m", "Suitcase carry — 3x20m por lado", "Pallof press — 3x10",
      "Nordic curl — 2x5", "Copenhagen plank — 3x20s",
      "Sprint 10m con salida reactiva (a la señal) — 5 reps",
    ],
    cooldown: COOLDOWN,
    why: "Es la sesión que reúne, en una sola vez, los patrones con mayor evidencia de transferencia al fútbol: fuerza unilateral, potencia horizontal, prevención de isquios/aductores y velocidad reactiva. No sustituye a las demás sesiones semanales, las corona cada 10-14 días para medir progreso real.",
    errors: "Meterla la semana de más carga de partidos; hacerla con técnica cansada solo por 'completar' los ejercicios.",
    measure: "Compara cada 4-6 semanas: distancia en el salto horizontal, tiempo en sprint 10m, y segundos sostenidos en farmer walk y Copenhagen plank.",
    musculos: "Cuerpo completo, con énfasis en cadena posterior, core anti-rotación y potencia de tren inferior.",
    transferencia: "Es el resumen físico de lo que un mediocentro necesita: aguantar el choque, arrancar primero, y no lesionarse en el proceso.",
    pro: "Muchas academias de élite (La Masia, Ajax, Sporting CP) usan una sesión de 'evaluación/referencia' periódica de este tipo para medir progreso real en vez de solo acumular entrenamientos sin más.",
  },
  {
    id: "gym-prevencion", day: "1-2x/semana (puede combinarse con Recuperación)", title: "Movilidad y prevención de tobillo/rodilla",
    dur: "40-45 min",
    objetivo: "Reducir el riesgo de esguince de tobillo y molestias de rodilla con equilibrio y control de aterrizaje.",
    warmup: ["Bicicleta suave — 5 min", "Movilidad general de cadera — 3 min"],
    items: [
      "Equilibrio a una pierna, ojos abiertos — 3x30s por pierna",
      "Equilibrio a una pierna, ojos cerrados — 2x20s por pierna",
      "Movilidad de tobillo en pared (rodilla a la pared) — 3x10 por pierna",
      "Sentadilla isométrica en pared — 3x25s",
      "Step-down controlado (bajar de un escalón despacio) — 3x8 por pierna",
      "Salto lateral con aterrizaje controlado (aguantar 2s quieto) — 3x6 por lado",
      "Elevación de talones a una pierna — 3x12 por pierna",
    ],
    cooldown: ["Movilidad de tobillo — 3 min", "Estiramiento de gemelo y cuádriceps — 4 min"],
    why: "El tobillo y la rodilla son las articulaciones que más se lesionan en fútbol base, y casi nunca se entrenan de forma dedicada — solo se tocan de pasada dentro de otras sesiones.",
    errors: "Saltarse el control de aterrizaje por ir rápido; hacer esta sesión solo cuando ya hay una molestia, en vez de antes.",
    measure: "Segundos de equilibrio a una pierna con ojos cerrados, comparado mes a mes (debe subir).",
    musculos: "Estabilizadores de tobillo, cuádriceps excéntrico, glúteo medio.",
    transferencia: "Aterrizar bien de un salto o un cambio de dirección sin que la rodilla ceda hacia dentro.",
    pro: "Los programas de prevención de lesiones más usados en fútbol juvenil (tipo FIFA 11+) se basan precisamente en equilibrio, control de aterrizaje y fuerza excéntrica como estos ejercicios.",
  },
  {
    id: "gym-core", day: "1x/semana", title: "Core y transferencia rotacional",
    dur: "45-50 min",
    objetivo: "Desarrollar un core que transmita fuerza real al golpeo y a la protección de balón, no solo estético.",
    warmup: WARMUP,
    items: [
      "Plancha — 3x30-40s", "Plancha lateral — 3x25s por lado", "Dead bug — 3x10",
      "Bird dog — 3x10 por lado", "Pallof press — 3x12", "Giro con balón medicinal contra pared — 3x8 por lado",
      "Rotación de tronco tumbado (cambiar rodillas de lado a lado) — 3x10",
      "Golpeo de balón medicinal al suelo (slam) — 3x6",
    ],
    cooldown: COOLDOWN,
    why: "El core de un mediocentro no es para 'marcar abdominales': es lo que transmite la fuerza de las piernas al golpeo y aguanta el contacto sin perder el equilibrio al girar.",
    errors: "Hacer planchas eternas sin variar el estímulo; ignorar el trabajo rotacional (giro, lanzamiento) que es el que más se usa realmente jugando.",
    measure: "Segundos de plancha lateral manteniendo la cadera alta y alineada, cada mes.",
    musculos: "Recto abdominal, oblicuos, core anti-rotación y rotacional.",
    transferencia: "Más potencia en el golpeo de balón, más estabilidad al girar protegiendo el balón, más aguante en el contacto.",
    pro: "El trabajo de core rotacional con balón medicinal es habitual en la preparación física de fútbol juvenil porque imita mejor el gesto real de golpeo que el abdominal clásico.",
  },

];

// ============ FÚTBOL — CAJA DE HERRAMIENTAS (60-150 min) ============
const FUTBOL_WARMUP = [
  "Toques libres (juggling con ambos pies) — 3 min",
  "100 pases a pared: 50 con pierna derecha, 50 con pierna izquierda",
  "First touch drill: recibir de pared y controlar orientado a la primera, alternando el pie de control — 5 min",
];

const FUTBOL = [
  // ============================================================
  // FASE 1 — BIBLIOTECA TÉCNICA: RUTINAS MAESTRAS
  // ============================================================
  {
    id: "fut-maestra-pase", day: "FASE 1 — Rutina maestra", title: "Rutina maestra: Pase completo", dur: "80-90 min",
    objetivo: "Dominar todos los tipos de pase que necesita un mediocentro moderno, con ambas piernas.",
    warmup: FUTBOL_WARMUP,
    items: [
      "PASE CORTO — a pared, un toque, ambas piernas — 100 reps",
      "PASE LARGO — diagonal 25-35m a un objetivo fijo, buscando precisión — 30 reps",
      "PASE FILTRADO — buscar el hueco entre dos conos que simulan defensas — 25 reps",
      "PASE ENTRE LÍNEAS — pasar por debajo de una cuerda/valla baja simulando la línea rival — 25 reps",
      "CAMBIO DE ORIENTACIÓN — pase largo al lado contrario del campo — 20 reps",
      "PASE CON ESCANEO PREVIO — escanear obligatoriamente antes de cada pase de este bloque — 15 min",
      "PASE ORIENTADO — primer toque orientado + pase en la misma acción, sin toques de más — 20 reps",
      "PASE TRAS GIRO — recibir, girar, y dar salida inmediata — 20 reps",
      "PASE TRAS CONDUCCIÓN — conducir 10m y dar un pase preciso sin frenar del todo — 15 reps",
      "PASE DE PRIMERAS — un solo toque, sin control previo, directo a pared — 30 reps",
      "PAREDES — combinación de pared real o simulada (pasas, recibes devuelta a un toque) — 15 min",
      "JUEGO DE TERCER HOMBRE — con pared simulando el tercer jugador: pasas, el 'tercero' devuelve a la primera zona — 15 min",
      "PASE BAJO PRESIÓN — con cronómetro (nº de pases limpios en 45s) o con compañero presionando — 15 min",
      "TODO EL BLOQUE CON PIE MALO — repetir una selección de los ejercicios anteriores solo con el pie no dominante — 15 min",
      "Cierre: Sprints — 3x6 (descanso completo entre series)",
    ],
    why: "Esta rutina cubre absolutamente todos los tipos de pase que necesita un mediocentro moderno. Con esto trabajado en profundidad, no hace falta otra rutina específica de pase — se toca cada variante real que aparece en un partido.",
    errors: "Saltarse los bloques menos vistosos (pase de primeras, cambio de orientación) por ir directo a lo más entretenido; no medir el pie malo por separado.",
    measure: "% de acierto por cada tipo de pase, registrado por separado — así se ve exactamente qué variante necesita más trabajo.",
    transferencia: "Ser el jugador que el equipo busca para salir jugando bajo cualquier tipo de presión, con cualquier tipo de pase que haga falta.",
    pro: "El modelo de posesión de La Masia y el juego de tercer hombre del Manchester City son las dos referencias más citadas en formación de pase de élite; esta rutina combina ambas.",
  },
  {
    id: "fut-maestra-control", day: "FASE 1 — Rutina maestra", title: "Rutina maestra: Control completo", dur: "60-75 min",
    objetivo: "Que el primer toque nunca sea el problema, en cualquier tipo de recepción.",
    warmup: FUTBOL_WARMUP,
    items: [
      "PRIMER TOQUE — a pared, un toque, orientado hacia un lado marcado — 50 reps",
      "CONTROL ORIENTADO — recibir siempre pensando en la siguiente acción, nunca 'a los pies' — 20 min",
      "RECEPCIONES AÉREAS — control con pecho/muslo + devolver de un toque — 20 reps",
      "RECEPCIONES DIFÍCILES — balón alto, con bote raro o mal dirigido — 20 reps",
      "RECEPCIONES ENTRE LÍNEAS — recibir de espaldas entre dos conos que marcan 'líneas' — 15 min",
      "PERFIL CORPORAL — perfilarse antes de que llegue el balón, nunca de frente cerrado — 15 min",
      "ESCANEO ANTES DE RECIBIR — doble mirada obligatoria antes de cada control de este bloque — 15 min",
      "GIRO TRAS CONTROL — control + giro inmediato hacia el espacio libre — 30 reps",
      "CONTROL BAJO PRESIÓN — con compañero pasivo y luego activo pegado a la espalda — 15 min",
      "CONTROL CON AMBAS PIERNAS — repetir una selección de bloques anteriores solo con pie malo — 15 min",
      "Cierre: Sprints — 3x6 (descanso completo entre series)",
    ],
    why: "El primer toque y el control orientado son la base de todo lo demás: si esto falla, ni el mejor pase ni el mejor regate sirven de nada porque el balón nunca sale limpio.",
    errors: "Practicar solo con balones fáciles y perfectos; controlar siempre de frente en vez de perfilarse antes.",
    measure: "% de controles limpios que dejan el balón listo para la siguiente acción sin toque extra, con cada pie y en cada tipo de recepción.",
    transferencia: "Recibir limpio en cualquier situación de partido, no solo cuando el balón llega perfecto y sin presión.",
    pro: "El primer toque orientado hacia el espacio libre es un pilar del modelo holandés (Ajax); las recepciones entre líneas son la firma del '8' o '10' en el fútbol de posición moderno.",
  },
  {
    id: "fut-maestra-regate", day: "FASE 1 — Rutina maestra", title: "Rutina maestra: Regate completo", dur: "70-80 min",
    objetivo: "Tener recursos reales para eliminar, crear espacio o proteger el balón bajo presión.",
    warmup: FUTBOL_WARMUP,
    items: [
      "RONALDINHO DRILL — microtoques, push-pull, elástico/flip-flap, croqueta — 20 min",
      "DRAG DRILL — giro con suela hacia atrás (drag-back), alejándote de un cono que simula presión — 20 reps",
      "CAMBIOS DE DIRECCIÓN — zigzag entre conos a máxima velocidad — 15 min",
      "CAMBIOS DE RITMO — conducción lento-rápido-lento hacia el cono/rival — 10 min",
      "SALIDAS POR AMBOS PERFILES — superar al cono/rival tanto por la derecha como por la izquierda — 20 reps",
      "PROTECCIÓN DEL BALÓN — conducir con el cuerpo entre el balón y un cono/compañero que presiona — 15 min",
      "REGATE PARA CREAR ESPACIO — regate simple que no busca eliminar, sino ganar medio metro para pasar — 15 reps",
      "1V1 — progresión cono → compañero pasivo → compañero activo, hacia portería pequeña — 20 min",
      "REGATE BAJO PRESIÓN — con cronómetro o con compañero cerrando el espacio — 15 min",
      "ELIMINACIÓN DEL RIVAL — regate real terminando siempre con ventaja clara hacia portería — 15 intentos",
      "TODO EL REPERTORIO CON PIE MALO — 15 min",
      "Cierre: Sprints — 3x6 (descanso completo entre series)",
    ],
    why: "El regate no es un adorno: sirve para crear espacio, eliminar a un rival, o simplemente proteger el balón un segundo más. Esta rutina cubre las tres funciones, no solo el regate 'bonito'.",
    errors: "Practicar el regate siempre sin ningún tipo de oposición ni referencia — así no se aprende a leer distancia y ángulo real.",
    measure: "% de regates efectivos (elimina, crea espacio o protege con éxito) en el nivel más alto de oposición que entrenes esa semana.",
    transferencia: "Salir de una presión 1v1 en el centro del campo sin perder el balón, o ganar el medio metro necesario para dar el siguiente pase.",
    pro: "El entrenamiento de 1v1 progresivo (sin oposición → cono → compañero pasivo → activo) es estándar en la formación técnica juvenil de clubes como el Sporting CP y el Ajax.",
  },
  {
    id: "fut-maestra-definicion", day: "FASE 1 — Rutina maestra", title: "Rutina maestra: Definición completo", dur: "60-75 min",
    objetivo: "Resolver limpio de todas las formas en que llega un remate en partido real.",
    warmup: FUTBOL_WARMUP,
    items: [
      "ONE TOUCH FINISH — autopase contra la pared + tiro a un toque — 20 tiros",
      "DEFINICIÓN TRAS PARED — combinación + remate directo — 15 tiros",
      "DEFINICIÓN TRAS CONTROL — control orientado + definición inmediata — 15 tiros",
      "DEFINICIÓN TRAS CONDUCCIÓN — conducción rápida + remate — 15 tiros",
      "DEFINICIÓN TRAS REGATE — regatear (cono o compañero) + remate — 15 tiros",
      "FINALIZACIÓN RÁPIDA — desde que recibes hasta que disparas, menos de 2 segundos — 15 intentos",
      "REMATES DE PRIMERA — sin control previo, un solo toque de golpeo — 15 tiros",
      "TIROS DESDE DIFERENTES ZONAS — frontal, escorado izquierda, escorado derecha, desde fuera del área — 20 tiros",
      "DEFINICIÓN BAJO PRESIÓN — con cronómetro o justo después de un sprint corto (fatiga leve) — 15 min",
      "TODO EL REPERTORIO CON PIE MALO — 15 tiros",
      "Cierre: Sprints — 3x6 (descanso completo entre series)",
    ],
    why: "Definir no es solo 'chutar fuerte': es resolver de la forma correcta según cómo llegó la jugada. Esta rutina cubre todas las formas reales en que un mediocentro llega al remate.",
    errors: "Concentrar toda la rutina en un solo día — repártela en 2 sesiones de la semana si notas que la calidad cae mucho al final.",
    measure: "% de tiros a puerta (no solo goles) por cada tipo de definición, y comparación pie bueno vs. pie malo.",
    transferencia: "Resolver limpio la jugada sea cual sea la forma en que llegaste al remate, no solo en la situación más cómoda.",
    pro: "Los circuitos de definición desde múltiples ángulos y tras distintas acciones previas son el estándar en sesiones de finalización de cualquier cantera de élite.",
  },

  // ============================================================
  // FASE 2 — SESIONES COMPLETAS (10-12, objetivos y duraciones variadas)
  // ============================================================
  {
    id: "fut-completa-rapido", day: "Sesión completa — objetivo: jugar rápido", title: "Jugar rápido", dur: "60 min",
    objetivo: "Reducir toques y tiempo de decisión para jugar más rápido de verdad.",
    warmup: FUTBOL_WARMUP,
    items: [
      "One touch drill: pase a pared cada vez más cerca, obligando a un toque cada vez más rápido — 15 min",
      "Rondo adaptado a un toque (con compañero o pared subiendo el ritmo) — 15 min",
      "Pase a pared y giro inmediato, sin pausas entre acciones — 15 min",
      "Juego reducido con regla de máximo 2 toques (con compañero) — 15 min",
      "Cierre: Sprints — 3x6 (descanso completo entre series)",
    ],
    why: "Jugar rápido no es correr rápido: es reducir el número de toques y el tiempo entre recibir y actuar. Toda la sesión gira en torno a esa única idea.",
    errors: "Bajar la calidad técnica solo por ir a un toque — el objetivo es rápido Y limpio, no una cosa sacrificando la otra.",
    measure: "% de acciones a uno o dos toques completadas sin error técnico.",
    pro: "La reducción de toques permitidos es una herramienta clásica de canteras como La Masia para forzar velocidad de decisión real.",
  },
  {
    id: "fut-completa-mediocentro", day: "Sesión completa — objetivo: mediocentro total", title: "Mediocentro total", dur: "90 min",
    objetivo: "Juntar escaneo, recepción y decisión en el perfil completo de mediocentro.",
    warmup: FUTBOL_WARMUP,
    items: [
      "Escaneo + perfil corporal antes de cada recepción — 15 min",
      "Recepción entre líneas + giro + pase filtrado inmediato — 20 min",
      "Rondo adaptado con presión y salida a un toque — 15 min",
      "1v1 progresivo terminando en pase filtrado o definición — 20 min",
      "Juego de tercer hombre con pared — 15 min",
      "Bloque mental: '3 cosas bien / 1 error / cómo corregirlo' — 5 min",
      "Cierre: Sprints — 3x6 (descanso completo entre series)",
    ],
    why: "Esta sesión junta todo lo que define al puesto: recibir bien, ver antes que nadie, y decidir entre romper líneas o dar continuidad.",
    errors: "Tratar cada bloque como aislado en vez de conectar uno con el siguiente igual que pasaría en una jugada real.",
    measure: "Nº de secuencias completas (escaneo-recepción-decisión) exitosas de principio a fin.",
    pro: "Esta combinación de escaneo, recepción entre líneas y pase filtrado es el perfil técnico que más valoran los ojeadores de cantera en un '8' con proyección.",
  },
  {
    id: "fut-completa-romper-lineas", day: "Sesión completa — objetivo: romper líneas", title: "Romper líneas", dur: "60 min",
    objetivo: "Ser el jugador que rompe líneas con el pase, no solo el que mantiene la posesión.",
    warmup: FUTBOL_WARMUP,
    items: [
      "Pase filtrado entre conos que simulan defensas — 15 min",
      "Pase entre líneas (por debajo de valla/cuerda) — 15 min",
      "Juego de tercer hombre — 15 min",
      "Situación real: circuito de conducción + pase filtrado + sprint tras el pase — 15 min",
      "Cierre: Sprints — 3x6 (descanso completo entre series)",
    ],
    why: "Romper líneas con el pase es la acción que más valor aporta de un mediocentro moderno — y necesita una sesión dedicada solo a eso, no un bloque suelto dentro de otra cosa.",
    errors: "Practicar el pase filtrado siempre sin ningún tipo de referencia de 'línea rival' (conos, valla) — así no se entrena la precisión real necesaria.",
    measure: "% de pases filtrados que llegan limpios al compañero/objetivo entre las líneas.",
    pro: "El pase que rompe líneas es la métrica que más usan los analistas de rendimiento actuales para valorar a un mediocentro por encima del volumen de pases totales.",
  },
  {
    id: "fut-completa-creatividad", day: "Sesión completa — objetivo: creatividad", title: "Creatividad", dur: "60 min",
    objetivo: "Encontrar soluciones distintas en espacio reducido sin perder exigencia técnica.",
    warmup: FUTBOL_WARMUP,
    items: [
      "Ronaldinho drill: elástico, croqueta, push-pull libre — 15 min",
      "Drag drill y giros de protección libres, sin patrón fijo — 15 min",
      "1v1 libre, buscando soluciones distintas cada intento — 15 min",
      "Definición creativa: probar remates distintos (vaselina, con efecto, de primeras) — 15 min",
      "Cierre: Sprints — 3x6 (descanso completo entre series)",
    ],
    why: "La creatividad también se entrena: dando espacio para probar soluciones distintas sin un patrón único 'correcto', dentro de una estructura que sigue siendo exigente.",
    errors: "Confundir creatividad con falta de exigencia — cada intento debe seguir buscando resolver la jugada, no solo hacer un truco.",
    measure: "Nº de soluciones distintas usadas con éxito en la sesión (no repetir siempre el mismo recurso).",
    pro: "Dar margen de exploración técnica dentro de una estructura exigente es un principio usado en el desarrollo de jugadores creativos en academias como el Manchester City.",
  },
  {
    id: "fut-completa-presion", day: "Sesión completa — objetivo: jugar bajo presión", title: "Presión", dur: "60 min",
    objetivo: "Demostrar bajo presión real lo que ya se hace bien en calma.",
    warmup: FUTBOL_WARMUP,
    items: [
      "Rondo adaptado con presión real de un compañero — 15 min",
      "Control bajo presión (compañero pegado a la espalda) — 15 min",
      "Pase bajo presión con cronómetro — 15 min",
      "Juego reducido con presión constante tras cada pérdida — 15 min",
      "Cierre: Sprints — 3x6 (descanso completo entre series)",
    ],
    why: "Todo lo que se hace bien sin presión hay que demostrarlo también con presión real — esta sesión existe solo para eso.",
    errors: "Entrenar siempre sin ningún tipo de presión y sorprenderse de que en partido cueste más.",
    measure: "% de acciones completadas con éxito bajo presión, comparado con el % en calma (la diferencia es el margen de mejora real).",
    pro: "Los 'ejercicios de salida de presión' son un bloque fijo en el entrenamiento técnico-táctico de canteras profesionales.",
  },
  {
    id: "fut-completa-transicion", day: "Sesión completa — objetivo: transición", title: "Transición", dur: "75 min",
    objetivo: "Aprovechar el segundo exacto después de recuperar el balón.",
    warmup: FUTBOL_WARMUP,
    items: [
      "1v1 defensivo + salida inmediata jugando en corto tras robar — 20 min",
      "Sprint reactivo tras una recuperación simulada — 15 min",
      "Juego reducido con regla 'gol en menos de 8s tras robar' — 20 min",
      "Definición rápida tras transición — 20 min",
      "Cierre: Sprints — 3x6 (descanso completo entre series)",
    ],
    why: "El segundo exacto después de robar el balón es donde más se deciden los partidos en el fútbol moderno — y casi nunca se entrena de forma específica.",
    errors: "Centrarse solo en el robo del balón y olvidar la velocidad de la transición inmediata siguiente.",
    measure: "Nº de recuperaciones que terminan en ocasión clara en menos de 8 segundos.",
    pro: "El foco en la transición inmediata tras recuperación es una prioridad explícita en la metodología de clubes como el Liverpool.",
  },
  {
    id: "fut-completa-dominio", day: "Sesión completa — objetivo: dominar el balón", title: "Dominar el balón", dur: "60 min",
    objetivo: "Que el balón nunca sea un problema, en ninguna condición física.",
    warmup: FUTBOL_WARMUP,
    items: [
      "Microtoques y dominio libre — 15 min",
      "Conducción con cambios de ritmo y protección de balón — 15 min",
      "Circuito técnico encadenado (control-regate-conducción sin parar) — 20 min",
      "Cierre: dominio bajo fatiga leve (tras 3-4 sprints cortos) — 10 min",
      "Cierre: Sprints — 3x6 (descanso completo entre series)",
    ],
    why: "Que el balón nunca sea un problema, en ninguna condición — cansado, bajo presión, o a máxima velocidad.",
    errors: "Practicar el dominio siempre parado y fresco, nunca en movimiento real ni con algo de fatiga.",
    measure: "Segundos de dominio/conducción sin perder el control, en fresco y bajo fatiga leve (comparar ambos).",
    pro: "La repetición masiva de toques y dominio es la base de escuelas técnicas como Coerver Coaching, usada en formación de jugadores de élite en todo el mundo.",
  },
  {
    id: "fut-completa-ocasiones", day: "Sesión completa — objetivo: creación de ocasiones", title: "Creación de ocasiones", dur: "90 min",
    objetivo: "Premiar la generación de ventaja y el último pase, no solo el gol.",
    warmup: FUTBOL_WARMUP,
    items: [
      "Pase filtrado + tercer hombre — 20 min",
      "1v1 y 2v1 (si hay compañeros) hacia portería, puntuando el último pase — 25 min",
      "Superioridades: aprovechar el jugador extra para generar ventaja clara — 20 min",
      "Definición tras creación — 20 min",
      "Bloque mental: visualizar una jugada de creación de gol propia — 5 min",
      "Cierre: Sprints — 3x6 (descanso completo entre series)",
    ],
    why: "Crear una ocasión clara vale más que rematar mal diez veces — esta sesión premia específicamente el último pase y la generación de ventaja, no solo el gol.",
    errors: "Puntuar solo los goles y no las ocasiones claras generadas, que es lo que de verdad hay que entrenar aquí.",
    measure: "Nº de ocasiones claras generadas (no solo goles) por sesión.",
    pro: "Las metodologías de posesión y superioridad numérica de clubes como el Manchester City priorizan explícitamente la generación de ventaja sobre el remate en sí.",
  },
  {
    id: "fut-completa-velocidad-mental", day: "Sesión completa — objetivo: velocidad mental", title: "Velocidad mental", dur: "60 min",
    objetivo: "Entrenar exclusivamente la velocidad de decisión, sin mezclar objetivos físicos.",
    warmup: FUTBOL_WARMUP,
    items: [
      "Reacción visual/auditiva/con números — 15 min",
      "Escaneo + decisión en menos de 1 segundo tras recibir — 15 min",
      "Pase bajo restricción de tiempo — 15 min",
      "Circuito de decisión con dos opciones reales (conducir o pasar según lectura) — 15 min",
      "Cierre: Sprints — 3x6 (descanso completo entre series)",
    ],
    why: "Jugar más rápido no es correr más — es procesar antes. Esta sesión entrena exclusivamente la velocidad de decisión, sin mezclar objetivos físicos.",
    errors: "Hacerlo siempre al mismo ritmo cómodo: sin presión de tiempo real, no se entrena la velocidad de decisión.",
    measure: "Tiempo de reacción desde el estímulo hasta la primera acción correcta.",
    pro: "El trabajo de reacción y decisión con restricción de tiempo es parte central del entrenamiento cognitivo en clubes como el Bayer Leverkusen.",
  },
  {
    id: "fut-completa-intensidad", day: "Sesión completa — objetivo: intensidad", title: "Intensidad", dur: "120 min",
    objetivo: "Sostener calidad técnica, física y de decisión al máximo nivel de exigencia.",
    warmup: FUTBOL_WARMUP,
    items: [
      "Bloque técnico a máxima velocidad de ejecución (pase, control, regate encadenados) — 30 min",
      "RSA (repetición de esprints): 10x15m cada 20 segundos — 15 min",
      "Juego reducido a máxima intensidad, sin pausas largas — 30 min",
      "Definición bajo fatiga acumulada — 20 min",
      "1v1 y 2v1 a ritmo de competición — 20 min",
      "Vuelta a la calma obligatoria (no opcional después de esta sesión) — 5 min",
      "Cierre: Sprints — 3x6 (descanso completo entre series)",
    ],
    why: "Esta es la sesión más exigente de todas — junta volumen técnico, físico y de decisión a máxima intensidad, para los días de mayor disponibilidad (fin de semana).",
    errors: "Hacerla entre semana con poco descanso antes o después de un entreno o partido de club.",
    measure: "Capacidad de mantener la calidad técnica en el último bloque comparado con el primero.",
    pro: "Las sesiones de alta intensidad concentrada son parte de la planificación de picos de carga en la preparación física de canteras profesionales, siempre bien situadas en el calendario semanal.",
  },
  {
    id: "fut-completa-fatiga", day: "Sesión completa — objetivo: técnica bajo fatiga", title: "Técnica bajo fatiga", dur: "90 min",
    objetivo: "Medir y entrenar la caída de calidad técnica bajo fatiga real.",
    warmup: FUTBOL_WARMUP,
    items: [
      "Bloque de activación de fatiga: sprints cortos repetidos — 15 min",
      "Inmediatamente después: control orientado + pase a pared — 20 min",
      "Inmediatamente después: decisión rápida (conducir o pasar según señal) — 20 min",
      "Cierre: definición ya con fatiga acumulada — 20 min",
      "Comparación: repetir el mismo bloque técnico en frío otro día para comparar",
      "Cierre: Sprints — 3x6 (descanso completo entre series)",
    ],
    why: "El fútbol se juega con fatiga acumulada, no siempre fresco. Esta sesión mide y entrena específicamente esa caída de calidad técnica bajo cansancio.",
    errors: "Saltarse el bloque de fatiga previo pensando que 'ya se está cansado del día' — necesita ser fatiga controlada y medida.",
    measure: "% de acierto técnico con fatiga comparado con el % en fresco.",
    pro: "Entrenar la técnica bajo fatiga controlada es un principio central en la preparación física-técnica integrada de clubes de fútbol de élite.",
  },
  {
    id: "fut-completa-referencia", day: "Sesión completa — sesión de referencia (fin de semana)", title: "Sesión de referencia — 2h30", dur: "150 min",
    objetivo: "Sesión de referencia periódica que integra las 4 rutinas maestras en una sola.",
    warmup: FUTBOL_WARMUP,
    items: [
      "ACTIVACIÓN COGNITIVA: reacción visual, auditiva y con números — 15 min",
      "TÉCNICA COMPLETA: selección de la rutina maestra de pase — 25 min",
      "TÉCNICA COMPLETA: selección de la rutina maestra de control — 20 min",
      "TÉCNICA COMPLETA: selección de la rutina maestra de regate — 20 min",
      "PARTE FÍSICA INTEGRADA: fuerza funcional en campo con balón — 20 min",
      "SITUACIONES REALES: rondo adaptado + juego reducido con transición — 25 min",
      "CREACIÓN Y DEFINICIÓN: selección de la rutina maestra de definición — 20 min",
      "COMPETICIÓN: circuito combinado contrarreloj puntuando — 15 min",
      "BLOQUE MENTAL + VUELTA A LA CALMA: visualización + '3 cosas bien / 1 error / cómo corregirlo' + estiramiento — 10 min",
      "Cierre: Sprints — 3x6 (descanso completo entre series)",
    ],
    why: "Esta es la sesión más completa de todas: toma un fragmento de cada rutina maestra (Fase 1) y lo integra en una sola sesión de nivel profesional. Es la que mejor resume todo el sistema.",
    errors: "Hacerla entre semana con poco descanso antes o después: por su volumen, funciona mejor un fin de semana o día sin cole/entreno de club.",
    measure: "Comparar mes a mes: tiempos de sprint, % de aciertos en definición, y calidad de decisión bajo presión en el bloque de competición.",
    pro: "Combinar fragmentos de las rutinas maestras en una sesión de referencia periódica es cómo las academias de élite miden progreso real en vez de solo acumular entrenamientos sin más.",
  },
  {
    id: "fut-completa-solo-2h", day: "Sesión completa — 100% SOLO", title: "Autoentrenamiento completo — 2 horas", dur: "115-120 min",
    objetivo: "Demostrar que se puede entrenar a nivel profesional completamente solo.",
    warmup: FUTBOL_WARMUP,
    items: [
      "ACTIVACIÓN COGNITIVA (solo): reacción a colores/números con conos, decidiendo hacia dónde salir — 15 min",
      "PASE Y PRIMER TOQUE (solo, pared): pase corto ambas piernas + primer toque orientado + pase de primeras — 25 min",
      "CONTROL Y GIRO (solo, pared): recepciones difíciles + control de espaldas + giro (Cruyff, drag-back, ruleta) — 20 min",
      "DOMINIO Y REGATE (solo, conos): Ronaldinho drill + slalom + 1v1 contra cono simulando rival + salidas por ambos perfiles — 20 min",
      "FUERZA EN CAMPO CON BALÓN (solo): zancada con balón + salto horizontal con control al caer + protección de balón contra un cono — 15 min",
      "SPRINTS CONECTADOS A ACCIÓN (solo): sprint reactivo tras controlar, tras pasar, tras un giro — 10 min",
      "DEFINICIÓN COMPLETA (solo, portería/pared/conos): one touch finish + tras conducción + tras regate + todos los ángulos + pie malo — 20 min",
      "BLOQUE MENTAL + VUELTA A LA CALMA: '3 cosas bien / 1 error / cómo corregirlo' + movilidad + estiramiento — 10 min",
      "Cierre: Sprints — 3x6 (descanso completo entre series)",
    ],
    why: "Esta sesión demuestra que no hace falta compañero ni equipo para entrenar a nivel profesional: con una pared, unos conos y una portería (o dos conos como porterías) se cubre pase, control, regate, físico específico, velocidad y definición en una sola sesión larga.",
    errors: "Saltarte el bloque de fuerza en campo por parecer 'menos importante estando solo': es tan entrenable en solitario como cualquier otro bloque.",
    measure: "Comparar mes a mes: tiempos de sprint, % de aciertos en definición, y calidad técnica en el último bloque comparado con el primero.",
    pro: "Los recursos de entrenamiento individual de mediocentros de élite (pared, conos, autopases) demuestran que el nivel técnico se puede construir en gran parte en solitario, con la disciplina adecuada.",
  },
  {
    id: "fut-completa-solo-90", day: "Sesión completa — 100% SOLO", title: "Técnica y decisión en solitario — 1h30", dur: "85-90 min",
    objetivo: "Técnica y decisión de calidad en un hueco de hora y media, sin depender de nadie.",
    warmup: FUTBOL_WARMUP,
    items: [
      "ACTIVACIÓN COGNITIVA (solo): escaneo con conos numerados, decidir en menos de 1 segundo — 12 min",
      "PASE BAJO TIEMPO (solo, pared): pase a pared con cronómetro, contar pases limpios en 45s, 3 intentos — 15 min",
      "CONTROL Y PERFIL (solo, pared): control orientado + perfil corporal + giro tras control — 15 min",
      "REGATE Y PROTECCIÓN (solo, conos): drag drill + protección de balón + cambios de ritmo — 15 min",
      "CIRCUITO DE DECISIÓN (solo): recibir-escanear-decidir entre conducir o pasar según lectura del cono libre/ocupado — 15 min",
      "DEFINICIÓN BAJO FATIGA LEVE (solo): 3-4 sprints cortos + tanda de tiros inmediatamente después — 10 min",
      "VUELTA A LA CALMA: movilidad + respiración — 5 min",
      "Cierre: Sprints — 3x6 (descanso completo entre series)",
    ],
    why: "Pensada para un hueco de hora y media sin depender de nadie: técnica de calidad y velocidad de decisión, sin ningún ejercicio que necesite compañero.",
    errors: "Meter algún bloque 'para dos' por costumbre — cada ejercicio de esta sesión está pensado específicamente para hacerse solo.",
    measure: "Nº de pases limpios contrarreloj (bloque 2) y % de aciertos en la definición bajo fatiga, comparado mes a mes.",
    pro: "Este tipo de sesión mixta técnica-cognitiva en solitario es la que usan jugadores de referencia para seguir progresando en épocas sin acceso a entrenamientos grupales.",
  },
  {
    id: "fut-bloques-fijos", day: "Sesión de bloques fijos — solo", title: "Toques, pase, regate y control", dur: "95 min",
    objetivo: "Profundizar en cada fundamento por separado, en bloques de tiempo bien delimitados.",
    warmup: FUTBOL_WARMUP,
    items: [
      "BLOQUE TOQUES (20 min): microtoques, push-pull, interior/exterior, dominio libre sin parar",
      "BLOQUE PASE (25 min): pase a pared ambas piernas + pase largo a objetivo + pase filtrado entre conos",
      "BLOQUE REGATE (25 min): croqueta, elástico, drag-back, 1v1 contra cono, salidas por ambos perfiles",
      "BLOQUE CONTROL (25 min): primer toque orientado + recepciones difíciles + control de espaldas y giro",
      "Cierre: Sprints — 3x6 (descanso completo entre series)",
    ],
    why: "Cuatro bloques grandes y bien delimitados en el tiempo, sin mezclarlos entre sí — ideal para días donde quieres profundizar bien en cada aspecto sin la complejidad de una sesión integrada.",
    errors: "Empezar un bloque tarde por alargarse en el anterior: respeta los tiempos para que los cuatro reciban la misma atención.",
    measure: "Nº de repeticiones de calidad completadas en cada bloque (no solo repeticiones totales).",
    pro: "Dedicar bloques de tiempo largos y bien diferenciados a cada fundamento es el enfoque clásico de sesión técnica pura usado en la formación de base antes de pasar a ejercicios integrados.",
  },
  {
    id: "fut-sprints-dedicada", day: "Sesión específica — solo o con 1 compañero", title: "Sprints",
    dur: "30-35 min",
    objetivo: "Mejorar la aceleración y velocidad máxima con la calidad que solo da el descanso completo entre series.",
    warmup: FUTBOL_WARMUP,
    items: [
      "Técnica de carrera (A-skip, B-skip, skipping) — 10 min",
      "Sprint reactivo: salida solo al ver una señal — 3x6",
      "Sprint 5m — 3x6, descanso completo",
      "Sprint 10m — 3x6, descanso completo",
      "Sprint 20m — 2x6, descanso completo",
      "Cambio de dirección a los 10m — 2x6 por lado",
      "Vuelta a la calma: movilidad + estiramiento — 5 min",
    ],
    why: "El sprint es la única capacidad física que se degrada más rápido si se entrena mal (con poco descanso) — esta sesión existe solo para hacerlo bien, sin mezclarlo con nada más.",
    errors: "Acortar los descansos entre series pensando que 'así se aprovecha mejor el tiempo': eso deja de ser trabajo de velocidad máxima y pasa a ser resistencia.",
    measure: "Tiempo en 5m, 10m y 20m cada 3-4 semanas.",
    transferencia: "Ganar el primer paso en un balón dividido y llegar antes que el rival en una transición.",
    pro: "El trabajo de aceleración con descanso completo entre repeticiones es el protocolo estándar en preparación física juvenil de élite.",
  },
];





const RECUPERACION = [
  { id: "rec-diario", day: "Todos los días", title: "Vuelta a la calma", dur: "10-15 min",
    items: ["Movilidad de cadera/tobillo", "Respiración de cierre"],
    why: "Las adaptaciones se consolidan en la recuperación.", errors: "Saltársela por prisa.",
    measure: "Sensación de rigidez al día siguiente.",
    pro: "La vuelta a la calma progresiva es un estándar de cualquier preparación física juvenil seria, no un extra opcional." },
  { id: "rec-movilidad", day: "1-2x/semana", title: "Movilidad dirigida (prevención)", dur: "40-45 min",
    items: ["Caderas — 10 min", "Tobillos — 8 min", "Isquios — 8 min", "Aductores — 8 min", "Core suave — 10 min"],
    why: "La prevención se entrena, no se improvisa cuando ya duele.", errors: "Hacerla solo tras una molestia.",
    measure: "Rango de movimiento de cadera cada mes.",
    pro: "Trabajar la movilidad de forma dirigida y no reactiva (solo cuando ya duele) es el enfoque recomendado por la fisioterapia deportiva preventiva moderna." },
  { id: "rec-piscina", day: "Tras partido", title: "Piscina — recuperación activa", dur: "20-30 min",
    items: ["Nado suave o caminar en el agua"], why: "Mueve las piernas cargadas sin impacto.",
    errors: "Convertirlo en entreno de natación intenso.", measure: "Piernas al día siguiente.",
    pro: "La recuperación activa de baja intensidad tras el esfuerzo es una práctica extendida en la preparación física de fútbol juvenil para acelerar la eliminación de fatiga." },
  { id: "rec-paseo", day: "Tras partido", title: "Paseo", dur: "20-30 min",
    items: ["Caminar a ritmo tranquilo"], why: "Mejor que reposo total para bajar rigidez.",
    errors: "Ninguno relevante.", measure: "Combina con sueño y energía del check-in.",
    pro: "El movimiento suave post-esfuerzo favorece la recuperación mejor que el reposo absoluto, según la literatura de fisiología del ejercicio." },
  { id: "rec-sauna", day: "Puntual, no fija", title: "Sauna (con matices)", dur: "5-10 min máx",
    items: ["Sesión corta con buena hidratación previa", "Con supervisión de un adulto"],
    why: "A los 13 años el cuerpo regula peor el calor: puntual y corta, priorizando sueño/agua/movilidad.",
    errors: "Sesiones largas tipo adulto.", measure: "Ante mareo o malestar, parar y consultar pediatra.",
    pro: "El uso puntual de calor para recuperación es común en algunas academias europeas, siempre de forma breve y supervisada en categorías juveniles." },
  { id: "rec-dom", day: "Domingo", title: "Descanso total", dur: "Todo el día",
    items: ["Sin balón, sin gimnasio", "Dormir 9-10 horas", "Movilidad suave opcional"],
    why: "Innegociable a los 13 años.", errors: "Entrenar 'un poco' igualmente.", measure: "Horas de sueño registradas.",
    pro: "El día de descanso completo semanal es un principio no negociable en la planificación de cualquier academia de formación con jugadores en edad de crecimiento." },
  { id: "rec-liberacion", day: "2-3x/semana", title: "Liberación miofascial (foam roller o pelota)", dur: "15 min",
    items: ["Cuádriceps — 2 min por pierna", "Isquiotibiales — 2 min por pierna", "Gemelo — 2 min por pierna", "Glúteo — 1 min por lado", "Espalda alta — 2 min"],
    why: "La liberación miofascial ayuda a reducir la rigidez muscular acumulada y mejora el rango de movimiento antes de que se convierta en molestia.",
    errors: "Pasar por encima de una zona con dolor agudo (eso no es rigidez normal, hay que consultar); hacerlo con prisa sin presión sostenida.",
    measure: "Sensación de rigidez matutina, comparada semana a semana.",
    pro: "La liberación miofascial es parte habitual de los protocolos de recuperación postentrenamiento en preparación física de fútbol juvenil." },
  { id: "rec-estiramiento-activo", day: "Después de cada sesión", title: "Estiramientos activos (no estáticos largos)", dur: "8-10 min",
    items: ["Zancada con rotación de tronco — 8 por lado", "Balanceo de pierna (swing) adelante-atrás — 10 por lado", "Balanceo de pierna lateral — 10 por lado", "Sentadilla profunda con apertura de cadera — 8 reps"],
    why: "Justo después de entrenar, el estiramiento activo (en movimiento) mantiene mejor la temperatura muscular que el estiramiento estático largo, y reduce menos la potencia para el resto del día.",
    errors: "Hacer estiramientos estáticos muy largos (más de 30-40s) inmediatamente después de un entreno de fuerza o velocidad.",
    measure: "Sensación de movilidad en las primeras horas después de entrenar.",
    pro: "La ciencia del entrenamiento recomienda estiramiento dinámico/activo post-esfuerzo y reservar el estiramiento estático largo para otros momentos del día." },
  { id: "rec-protocolo-postpartido", day: "El mismo día del partido, después de jugar", title: "Protocolo postpartido", dur: "20-25 min",
    items: ["Vuelta a la calma con balón suave (10 min)", "Hidratación inmediata", "Comida con proteína e hidratos en las 2 horas siguientes", "Ducha y cambio de ropa lo antes posible", "Elevar las piernas 10 min si hay piernas muy cargadas"],
    why: "Lo que se hace en la primera hora después de un partido influye directamente en cómo se llega al entreno de la semana siguiente.",
    errors: "Irse directo a casa sin ningún tipo de vuelta a la calma ni hidratación, sobre todo en partidos de calor.",
    measure: "Sensación de piernas al día siguiente del partido.",
    pro: "Los protocolos postpartido estructurados (hidratación, nutrición, vuelta a la calma) son estándar en la recuperación de cualquier categoría de formación seria." },
  { id: "rec-pistola-masaje", day: "Después de entrenar o antes de dormir", title: "Pistola de masaje (percusión)", dur: "10-12 min",
    items: [
      "Cuádriceps — 90s por pierna, intensidad baja-media, nunca sobre el hueso",
      "Isquiotibiales — 90s por pierna",
      "Gemelo — 60s por pierna",
      "Glúteo — 60s por lado",
      "Espalda alta (evitando la columna directamente) — 90s",
      "Nunca usar sobre articulaciones, huesos, ni zonas con dolor agudo",
    ],
    why: "La percusión ayuda a reducir la sensación de rigidez muscular y puede mejorar el riego sanguíneo local después de cargas altas — es un complemento útil, no un sustituto de la movilidad o el sueño.",
    errors: "Usarla directamente sobre huesos, articulaciones, o zonas con dolor agudo; usarla a máxima intensidad desde el primer día sin acostumbrar el cuerpo.",
    measure: "Sensación de rigidez muscular al día siguiente comparada con no usarla.",
    pro: "El masaje de percusión es una herramienta de recuperación cada vez más habitual en fútbol profesional, siempre como complemento y nunca sustituyendo sueño, hidratación o movilidad." },
];

const MENTAL = [
  { id: "men-visual", day: "Viernes", title: "Visualización pre-competitiva", dur: "15 min",
    items: ["Visualizar recibir, girar, decidir", "Respiración de cierre"],
    why: "Prepara la decisión antes de que ocurra en partido real.", errors: "Visualizar solo el gol.",
    measure: "Confianza pre-partido (1-10).",
    pro: "La visualización pre-competitiva es una herramienta estándar de la psicología del deporte aplicada a futbolistas de cantera y profesionales." },
  { id: "men-post", day: "Después de cada entreno", title: "Mentalidad competitiva", dur: "5 min",
    items: ["3 cosas bien", "1 error", "Cómo corregirlo"],
    why: "La autoevaluación honesta es tan importante como la técnica.", errors: "Solo autocrítica negativa.",
    measure: "Constancia semanal.",
    pro: "El registro de autoevaluación tras cada sesión es una práctica habitual en programas de desarrollo de talento para acelerar el aprendizaje consciente." },
  { id: "men-semanal", day: "Domingo", title: "Check-in mental", dur: "5 min",
    items: ["Aceptar una crítica sin justificarla", "Mejor decisión de la semana"],
    why: "Aceptar corrección es desarrollo, igual que la técnica.", errors: "Solo autocrítica negativa.",
    measure: "Una frase de la semana.",
    pro: "Aceptar la corrección sin justificarse es, según psicólogos deportivos, uno de los rasgos que más diferencia a los jugadores que progresan rápido en cantera." },
  { id: "men-respiracion", day: "Antes de cada partido", title: "Respiración de control de nervios", dur: "5 min",
    items: ["Respiración 4-4-6 (inhalar 4s, retener 4s, exhalar 6s) — 10 ciclos", "Repetirlo en el vestuario justo antes de salir al campo"],
    why: "Los nervios antes de competir son normales incluso en profesionales. Controlar la respiración es la herramienta más rápida y accesible para bajar la activación excesiva.",
    errors: "Reservar esta técnica solo para partidos 'importantes' — cuanto más se practica en calma, mejor funciona cuando de verdad hace falta.",
    measure: "Sensación de nervios antes de salir al campo (escala 1-10), comparada partido a partido.",
    pro: "Las técnicas de respiración controlada son una herramienta básica y muy usada en psicología del deporte para gestionar la activación previa a la competición." },
  { id: "men-manejo-error", day: "Durante cualquier entreno o partido", title: "Gestión del error en caliente", dur: "—",
    items: ["Regla de los 5 segundos: máximo 5 segundos de frustración visible tras un fallo, luego foco en la siguiente jugada", "Frase de reseteo propia (ej. 'siguiente') para decir en voz baja tras un error", "Evitar buscar culpables (árbitro, compañero, campo) como primera reacción"],
    why: "Un jugador que se queda 2 minutos enfadado por un fallo ya ha perdido 2 minutos de partido en los que podría haber corregido algo. La gestión del error en caliente es una habilidad entrenable, no un rasgo de carácter fijo.",
    errors: "Reprimir la frustración sin más en vez de canalizarla hacia la siguiente acción — no se trata de no sentirla, sino de no dejar que dure.",
    measure: "Tiempo medio (autopercibido) entre un error y volver a estar 100% metido en el partido.",
    pro: "La gestión rápida del error es uno de los rasgos psicológicos más citados en estudios sobre jugadores jóvenes que progresan hacia el alto rendimiento." },
  { id: "men-confianza", day: "1x/semana", title: "Banco de confianza", dur: "10 min",
    items: ["Escribir 3 momentos del último mes en los que jugó bien o tomó una buena decisión", "Releer esta lista antes de un partido difícil o tras una mala racha", "Añadir un nuevo momento cada semana, sin borrar los anteriores"],
    why: "En rachas bajas es fácil olvidar que se sabe jugar bien. Tener un registro real (no inventado) al que volver ayuda a mantener la confianza basada en hechos, no en el estado de ánimo del día.",
    errors: "Escribir generalidades vagas ('jugué bien') en vez de momentos concretos y específicos.",
    measure: "Nº de entradas acumuladas en el banco de confianza a lo largo de la temporada.",
    pro: "Los registros de éxitos pasados son una herramienta habitual en psicología del deporte para sostener la confianza basada en evidencia real, no en percepciones del momento." },
];

const VIDEO = [
  { id: "vid-ref", day: "Miércoles", title: "Modelo de referencia", dur: "20 min",
    items: ["Clips de Pedri: orientación antes de recibir", "Cómo ocupa el medio espacio"],
    why: "Conecta modelo de referencia con lo entrenado ese día.", errors: "Ver sin anotar qué replicar.",
    measure: "1 idea concreta por sesión.",
    pro: "El análisis de modelos de referencia (ver a un jugador similar en tu posición) es una técnica habitual en el aprendizaje motor por observación." },
  { id: "vid-auto", day: "Viernes", title: "Autoanálisis", dur: "20 min",
    items: ["Revisar último partido/entreno", "2 aciertos a reforzar", "1 error a corregir (máx.)"],
    why: "No saturar con correcciones el día antes de competir.", errors: "Corregir varias cosas a la vez.",
    measure: "Repetición del error la semana siguiente.",
    pro: "Limitar el autoanálisis a un único error antes de competir sigue el principio de carga cognitiva: demasiadas correcciones a la vez empeoran el rendimiento, no lo mejoran." },
  { id: "vid-rival", day: "Día antes del partido, si hay vídeo disponible", title: "Análisis del rival", dur: "20-25 min",
    items: ["Ver el último partido del rival (si hay grabación) centrado en su mediocentro", "Anotar: ¿presiona alto o espera? ¿juega en corto o en largo?", "Identificar un patrón claro a aprovechar (ej. 'su mediocentro deja mucho espacio a la espalda')"],
    why: "Prepararse contra un rival concreto, no solo trabajar en abstracto, es lo que hacen los equipos a partir de cierto nivel — y es una ventaja competitiva accesible incluso en categorías de formación si hay grabaciones disponibles.",
    errors: "Intentar analizar todo el equipo rival en vez de centrarse en el propio puesto (mediocentro) y en 1-2 patrones claros.",
    measure: "Anotar si el patrón identificado se confirmó o no durante el partido real.",
    pro: "El análisis de rival centrado en la posición propia es una práctica estándar en el trabajo de analistas de rendimiento de clubes profesionales, adaptada aquí a lo que es viable en cantera." },
  { id: "vid-comparativa", day: "1x al mes", title: "Comparativa de progreso propio", dur: "20 min",
    items: ["Ver un clip propio de hace 1-2 meses de un gesto técnico concreto (ej. control orientado)", "Ver el mismo gesto en un vídeo reciente", "Comparar: ¿qué ha cambiado? ¿qué sigue igual?", "Anotar 1 mejora clara y 1 aspecto que aún no ha cambiado"],
    why: "Es fácil sentir que no se progresa cuando se entrena todos los días. Comparar vídeo de verdad, no solo la memoria, da una imagen más honesta del progreso real.",
    errors: "Comparar partidos completos en vez de un gesto técnico concreto — así es difícil aislar qué ha mejorado realmente.",
    measure: "Nº de mejoras técnicas identificadas de forma objetiva cada mes.",
    pro: "El análisis de vídeo longitudinal (comparar el mismo gesto en el tiempo) es una herramienta habitual en el seguimiento de talento en academias de fútbol." },
];

const HABITOS = [
  { id: "hab-manana", day: "Cada mañana", title: "Rutina de mañana", dur: "10 min",
    items: [
      "Levantarse a una hora similar todos los días (incluidos findes)",
      "Vaso de agua al despertar",
      "Desayuno con proteína (huevo, yogur, jamón...) + fruta o cereal",
      "Nada de móvil los primeros 15 minutos del día",
    ],
    why: "Empezar el día con rutina estable mejora el rendimiento y el humor mucho más que cualquier suplemento.",
    errors: "Saltarse el desayuno antes de un entreno o partido por las prisas.",
    measure: "Días de la semana con desayuno completo antes de entrenar.",
    pro: "Una rutina de mañana estable es una de las recomendaciones más consistentes en la preparación de jóvenes deportistas, por su efecto directo en el estado de alerta y el humor.",
  },
  { id: "hab-hidratacion", day: "Todo el día", title: "Hidratación", dur: "constante",
    items: [
      "Botella de agua siempre visible durante el día y en el entreno",
      "Beber antes de tener sed, no esperar a notarla",
      "Evitar bebidas azucaradas/energéticas en días de entreno o partido",
    ],
    why: "Incluso una deshidratación leve baja la velocidad de reacción y la concentración.",
    errors: "Beber mucho de golpe justo antes de jugar en vez de repartirlo durante el día.",
    measure: "Color de la orina claro = bien hidratado (más oscuro = beber más).",
    pro: "La hidratación programada (no reactiva a la sed) es una recomendación estándar de la nutrición deportiva juvenil.",
  },
  { id: "hab-comidas", day: "Cada comida principal", title: "Comer como futbolista", dur: "—",
    items: [
      "Proteína en cada comida (huevo, pollo, pescado, legumbre, lácteo)",
      "Hidratos de calidad en la comida previa a entrenar (arroz, pasta, pan, fruta)",
      "Verdura u hortaliza en comida y cena",
      "Snacks ultraprocesados: excepción, no norma",
    ],
    why: "No hace falta una dieta especial de futbolista profesional: comer variado y suficiente ya es el 90% del trabajo.",
    errors: "Entrenar fuerte con el estómago vacío o recién comido pesado.",
    measure: "Energía en el entreno (escala 1-10) los días que ha comido bien vs. los días que no.",
    pro: "Comer proteína en cada comida principal y cuidar los hidratos antes de entrenar es la base de cualquier guía de nutrición deportiva juvenil, sin necesidad de dietas complejas.",
  },
  { id: "hab-pantallas", day: "Cada noche", title: "Pantallas y sueño", dur: "30-45 min antes de dormir",
    items: [
      "Apagar pantallas (móvil, tablet, consola) 30 min antes de dormir",
      "Habitación oscura y fresca para dormir",
      "Hora fija de dormir que permita 9-10 horas",
    ],
    why: "La luz de las pantallas retrasa el sueño y la calidad del descanso, que es cuando el cuerpo realmente mejora tras entrenar.",
    errors: "Usar el móvil en la cama 'solo un rato' antes de dormir.",
    measure: "Horas de sueño registradas en el check-in semanal.",
    pro: "Reducir pantallas antes de dormir es una de las recomendaciones con más respaldo científico en el rendimiento deportivo juvenil, por su efecto sobre la calidad del sueño.",
  },
  { id: "hab-estudio", day: "Días de colegio", title: "Equilibrio con el colegio", dur: "—",
    items: [
      "Deberes/estudio antes de la pantalla de ocio, no después",
      "Avisar con tiempo si un examen coincide con mucha carga de entreno",
    ],
    why: "Un futbolista de cantera que descuida el colegio tiene, de hecho, más presión familiar y menos margen mental para rendir bien en el campo.",
    errors: "Dejar todo el estudio para el día antes del examen por priorizar el entreno.",
    measure: "Cumplimiento semanal de deberes antes del tiempo de ocio.",
    pro: "El equilibrio entre estudio y deporte es explícitamente parte del modelo de 'desarrollo a largo plazo del deportista' (LTAD) usado en muchas federaciones.",
  },
  { id: "hab-actitud", day: "Cada día", title: "Actitud y hábitos mentales", dur: "2 min",
    items: [
      "Saludar y despedirse de entrenadores y compañeros siempre",
      "Aceptar una corrección sin poner excusa en el momento",
      "Anotar algo que salió bien, aunque el día haya sido flojo",
    ],
    why: "La actitud es lo primero que ve un entrenador o un ojeador, antes incluso que el nivel técnico.",
    errors: "Justificarse en el momento en vez de escuchar la corrección primero.",
    measure: "Autopercepción semanal de actitud (1-10), sin autoengañarse.",
    pro: "La actitud ante la corrección es uno de los criterios que más citan los ojeadores de cantera al valorar el potencial de un jugador, por encima incluso de gestos técnicos puntuales.",
  },
  { id: "hab-noche", day: "Cada noche", title: "Rutina de noche", dur: "10 min",
    items: [
      "Preparar la mochila y la equipación del día siguiente (nada de prisas por la mañana)",
      "Dejar el agua de mañana preparada",
      "Repasar en 1 minuto qué toca entrenar mañana",
      "Apagar pantallas y luz a la hora fija acordada",
    ],
    why: "Preparar la noche anterior elimina la fricción de la mañana, que es donde más se pierden hábitos por las prisas.",
    errors: "Dejarlo todo para el último minuto de la mañana siguiente.",
    measure: "Días de la semana en los que sale de casa sin agobios ni olvidos.",
    pro: "La preparación anticipada del equipo y el material es un hábito estándar en academias de fútbol base para reducir el estrés antes de competir.",
  },
  { id: "hab-gratitud", day: "Cada noche, 2 min", title: "Gratitud y cierre mental", dur: "2 min",
    items: [
      "Escribir o decir en voz alta 1 cosa buena del día (dentro o fuera del fútbol)",
      "Pensar en una persona que le ha ayudado hoy (entrenador, compañero, familia) y por qué",
    ],
    why: "Cerrar el día con gratitud reduce la rumiación negativa antes de dormir y mejora el estado de ánimo general, según psicología positiva aplicada al deporte.",
    errors: "Convertirlo en una lista larga y forzada — con una cosa concreta y sincera basta.",
    measure: "Constancia: la mayoría de noches de la semana, no solo cuando el día fue bueno.",
    pro: "Programas de desarrollo de talento integral incluyen prácticas breves de gratitud/reflexión como parte del bienestar del deportista joven, no solo del físico.",
  },
  { id: "hab-cero-excusas", day: "Cada día", title: "Regla de cero excusas", dur: "—",
    items: [
      "Si algo sale mal, primero identificar qué depende de mí, luego lo demás",
      "Evitar frases como 'es que...' como primera respuesta ante un error",
      "Sustituir la excusa por una acción concreta para la próxima vez",
    ],
    why: "El hábito de buscar excusas automáticas frena el aprendizaje; el hábito de buscar la acción concreta lo acelera.",
    errors: "Confundir 'cero excusas' con 'no expresar cómo te sientes' — se puede estar frustrado y aun así no excusarse.",
    measure: "Nº de veces que identifica una acción concreta tras un error, en vez de una justificación.",
    pro: "La orientación a la acción tras el error (en vez de la justificación) es uno de los rasgos psicológicos más citados en estudios sobre jugadores de éxito en categorías de formación.",
  },
  { id: "hab-puntualidad", day: "Cada entreno/partido", title: "Puntualidad y profesionalidad", dur: "—",
    items: [
      "Llegar con margen para cambiarse sin prisas, no justo a la hora",
      "Avisar con antelación si un día no puede entrenar, nunca en el último minuto salvo emergencia",
      "Material siempre listo y en buen estado (botas, canilleras, botella de agua)",
    ],
    why: "La puntualidad y la fiabilidad son gratis, no dependen del talento, y son de lo primero que un entrenador nota para dar confianza y minutos.",
    errors: "Restarle importancia por ser 'solo puntualidad' y no una habilidad futbolística.",
    measure: "Semanas seguidas sin ningún retraso ni olvido de material.",
    pro: "En categorías de formación de cualquier cantera seria, la fiabilidad fuera del campo pesa tanto como el nivel técnico a la hora de dar continuidad a un jugador.",
  },
  { id: "hab-rca-cuidados", day: "Verano/pretemporada (oficial RC Alcobendas)", title: "Cuidados de pretemporada", dur: "—",
    items: [
      "Zapatillas adecuadas: de running bien abrochadas con calcetines para carrera, y de suela amplia y estable para gimnasio",
      "Entrenar al aire libre a primera o última hora del día para evitar el calor fuerte",
      "Hidratarse antes, durante y después del ejercicio, preferentemente con agua",
      "Dormir entre 8 y 10 horas diarias",
      "Evitar excesos de comida/bebida en eventos sociales de verano",
      "Controlar el peso regularmente, al menos una vez cada dos días",
    ],
    why: "Estas son las recomendaciones oficiales del plan de pretemporada de verano del RC Alcobendas — el verano es la época del año donde más fácil es descuidar estos básicos por vacaciones y eventos sociales.",
    errors: "Pensar que estas recomendaciones son 'de relleno': el calzado incorrecto y el calor mal gestionado son causa directa de muchas lesiones de pretemporada.",
    measure: "Cumplimiento semanal de cada punto, especialmente horas de sueño y control de peso.",
    pro: "Documento oficial del club: OFFSEASON 26/27, Entrenamientos periodo de verano, Cadete-Juvenil, PF Eduardo Sánchez.",
  },
];

const CATEGORIES = {
  gym: { label: "Gym", icon: Dumbbell, data: GYM, accent: "#2F6FED" },
  futbol: { label: "Fútbol", icon: CircleDot, data: FUTBOL, accent: "#16A34A" },
  recuperacion: { label: "Recuperación", icon: HeartPulse, data: RECUPERACION, accent: "#0D9488" },
  mental: { label: "Mental", icon: Brain, data: MENTAL, accent: "#7C3AED" },
  video: { label: "Vídeo", icon: Video, data: VIDEO, accent: "#EA580C" },
};

// ============ CAJA DE HERRAMIENTAS POR DIVISIÓN (ampliable) ============
const TOOLBOX = {
  futbol: [
    { cat: "Combos rápidos (2-3 pasos)", drills: [
      "Regate de 2 conos + definir a puerta",
      "Pared + control orientado + pase largo",
      "Conducción 10m + giro + pase atrás",
      "Control aéreo + regate + centro",
      "Recepción de espaldas + giro + remate",
      "Doble pared + finalización a un toque",
      "Cono a cono en zigzag + disparo raso",
    ] },
    { cat: "Primer toque", drills: ["Control orientado a un toque desde pase raso", "Control de espaldas con giro inmediato", "Amortiguación de balón aéreo con muslo", "Control con el exterior alejándose de un cono", "Control sentado (parar el balón con el interior sin que rebote)"] },
    { cat: "Escaneo", drills: ["Doble mirada obligatoria antes de cada control", "Rondo con escaneo cronometrado", "Conducción con orientación cada 2s", "Escaneo con conos numerados y salida al número gritado", "Escaneo antes de cada pase a pared"] },
    { cat: "Perfil corporal", drills: ["Recepción semi-abierta antes del pase", "Giro de 90° al recibir de espaldas", "Cambio de apoyo antes del control", "Perfilarse antes de que llegue el balón, siempre"] },
    { cat: "Pase", drills: ["Pase raso a un toque en rondo", "Pase de ruptura de línea", "Pase largo diagonal 30-40m", "Pase con el exterior del pie", "Pase picado por encima de un obstáculo bajo", "Pase a un toque contra dos paredes en ángulo"] },
    { cat: "Control", drills: ["Control orientado bajo oposición pasiva", "Control aéreo con pecho", "Control-giro-pase en 2 segundos", "La Croqueta (cambio interior-interior rápido, estilo Iniesta)", "Control con la suela parando en seco"] },
    { cat: "Conducción", drills: ["Conducción con cambio de ritmo", "Conducción cabeza arriba entre conos", "Conducción protegiendo balón con el cuerpo", "Conducción en 'S' entre conos muy juntos", "Conducción con parada brusca cada 5m"] },
    { cat: "Regate", drills: ["Croqueta simple", "Giro Cruyff (amago + giro de protección)", "Ruleta / roulette bajo presión (estilo Zidane)", "Elástico / flip-flap (estilo Ronaldinho)", "Eliminación con cambio de ritmo, sin floritura", "Túnel a un cono (caño simulado)", "Amago de cuerpo sin tocar el balón + salida"] },
    { cat: "Finalización", drills: ["Remate de primeras tras centro", "Definición tras conducción", "Remate raso ajustado al palo", "Vaselina tras control orientado", "Remate cruzado desde banda", "Definición con el exterior del pie"] },
    { cat: "Velocidad", drills: ["Salidas de 5-10-20m", "Técnica de carrera (skips)", "Aceleración desde posiciones variadas", "Salida desde sentado", "Sprint tras cambio de dirección brusco"] },
    { cat: "Cambios de dirección", drills: ["Test 505", "Zigzag reactivo", "Frenada + reaceleración", "Cambio de dirección a 45° a máxima velocidad", "Cambio de dirección a 90° con balón"] },
    { cat: "Juego bajo presión", drills: ["Rondo 4v2 a 2 toques", "Recepción de espaldas con presión inmediata", "Salida de presión en espacio reducido", "Pase con cronómetro contando pases limpios"] },
    { cat: "Juego entre líneas", drills: ["Recepción entre dos líneas de conos", "Giro y progresión tras recibir de espaldas", "Combinación con pared entre líneas"] },
    { cat: "Orientación corporal", drills: ["Perfilarse antes de cada recepción", "Recepción con cuerpo semi-abierto", "Cambio de perfil según presión del rival"] },
    { cat: "Defensa", drills: ["1v1 defensivo puro", "Basculación en bloque", "Anticipación de pase rival", "Distancia y ángulo antes de entrar al balón"] },
    { cat: "Posicionamiento", drills: ["Ocupar el medio espacio en rondo posicional", "Ajuste de distancia con el compañero de pivote", "Coberturas tras pérdida"] },
    { cat: "Toma de decisiones", drills: ["Rondo con reglas que cambian", "Juego con restricción de toques variable", "Decisión rápida bajo dos opciones de pase"] },
    { cat: "Resistencia específica", drills: ["Circuito técnico intermitente 30/30", "Posesión continua sin pausas", "RSA con balón"] },
    { cat: "Centros y juego aéreo", drills: ["Centro + remate", "Llegada al segundo palo", "Cabeceo defensivo y ofensivo", "Cabeceo en salto con carrera de aproximación"] },
    { cat: "Balón parado", drills: ["Golpeo de falta directa a puerta", "Saque de banda largo", "Córner al primer palo", "Penalti: rutina de golpeo fija"] },
    { cat: "Pie no dominante (sueltos)", drills: ["Pase a pared solo pie malo", "Control orientado solo pie malo", "Regate simple solo pie malo", "Remate solo pie malo"] },
    { cat: "Combos rápidos — más variantes", drills: [
      "Autopase contra pared + giro + pase largo",
      "Slalom entre conos + remate cruzado",
      "Control aéreo + conducción + pase filtrado",
      "Recepción de espaldas + croqueta + definición",
      "Pared doble + sprint + remate de primeras",
      "Cambio de dirección + amago + pase al hueco",
    ] },
    { cat: "Juego aéreo (sueltos)", drills: ["Control de pecho tras balón lanzado alto", "Cabeceo de control (bajar el balón al pie con la cabeza)", "Disputa aérea simulada contra un cono/obstáculo", "Remate de cabeza en carrera"] },
    { cat: "Coordinación y agilidad", drills: ["Escalera de agilidad — frecuencia de pies", "Salto a la comba con balón cerca del pie", "Circuito de conos con patrón cambiante cada vez", "Coordinación óculo-pédica: recibir con un pie, pasar con el otro sin pausa"] },
    { cat: "Resistencia a la repetición de esprints (sueltos)", drills: ["6x20m cada 25s", "8x10m cada 15s", "Sprint + control + sprint (encadenado) x6"] },
    { cat: "Recepción bajo distintos ritmos", drills: ["Recibir un pase raso rápido y amortiguar en un toque", "Recibir un pase lento y adelantarse a por él en conducción", "Recibir un pase con bote medio, controlando antes de que bote dos veces"] },
    { cat: "Pase con el interior a distintas alturas", drills: ["Pase raso pegado al suelo", "Pase medio a la altura de la rodilla de un compañero imaginario", "Pase elevado corto, tipo 'lobo', por encima de un obstáculo pequeño"] },
    { cat: "Definición de cabeza y volea", drills: ["Volea tras autopase con la mano", "Definición de cabeza en plancha (semi-tumbado)", "Remate de volea cruzada"] },
    { cat: "Salidas explosivas con balón", drills: ["Salida explosiva desde parado con balón pegado al pie", "Salida explosiva tras amago de cuerpo", "Salida explosiva cambiando de dirección a los 3 metros"] },
    { cat: "Conducción de espaldas y lateral", drills: ["Conducción de espaldas controlada (para proteger balón retrocediendo)", "Conducción lateral (crossover) manteniendo el balón cerca", "Conducción girando 180° sin perder el control"] },
    { cat: "Remates de larga distancia", drills: ["Disparo desde fuera del área, potencia", "Disparo desde fuera del área, colocación", "Disparo tras control orientado desde lejos"] },
    { cat: "Juego con el cuerpo (protección avanzada)", drills: ["Protección de balón con el brazo (dentro del reglamento) ante un cono que empuja", "Cambio de apoyo constante mientras se protege el balón", "Aguantar el balón de espaldas 3 segundos antes de girar"] },
    { cat: "Recursos de pase poco usuales", drills: ["Pase de tacón simple", "Pase con el exterior sin mirar directamente (visión periférica)", "Pase en 'no-look' tras fijar con la mirada otro lado"] },
    { cat: "Control con distintas superficies", drills: ["Control con el pecho bajando el balón al pie en un solo movimiento", "Control con el muslo amortiguando hacia adelante", "Control con la cabeza bajando el balón controlado"] },
    { cat: "Juego de espaldas a portería (hold-up play)", drills: ["Recibir de espaldas aguantando la posición ante presión de un cono", "Recibir de espaldas y devolver de un toque (pared) sin girar", "Proteger balón de espaldas y esperar apoyo antes de soltar"] },
    { cat: "Presión y contrapresión", drills: ["Presión inmediata a un cono tras perder el balón (6 segundos)", "Presión en diagonal cerrando la línea de pase", "Simulación de contrapresión tras pérdida propia en conducción"] },
    { cat: "Transición defensa-ataque", drills: ["Al recuperar (simulado), primer pase obligatorio hacia adelante si hay opción", "Transición: recuperar + conducir 15m + pase o tiro", "Decisión rápida tras recuperar: ¿jugar en corto o buscar la ruptura?"] },
    { cat: "Remates con efecto y colocación", drills: ["Remate con rosca buscando la escuadra", "Remate raso con el interior buscando el palo largo", "Remate a la media vuelta (definición de espaldas girando)"] },
    { cat: "Control-pivote (turn and go)", drills: ["Control con el exterior + salida inmediata en conducción", "Control orientado + arrancada en el mismo movimiento", "Recepción + pivote de 180° + aceleración"] },
    { cat: "Juego combinativo triangular", drills: ["Triángulo de pases con pared simulando 2 apoyos", "Combinación en triángulo con cambio de orientación final", "Pase-apoyo-pase en carrera sin parar el balón"] },
    { cat: "Definición en espacios reducidos", drills: ["Remate desde muy cerca con portero simulado (cono en la portería)", "Definición rápida en el área pequeña tras rebote", "Reacción a rechace y definición inmediata"] },
    { cat: "Small sided games (juegos reducidos)", drills: [
      "1v1 + apoyo neutral hacia mini-portería",
      "2v2 a portería pequeña, gana el primero a 3 goles",
      "3v3 posesión: gol solo vale tras 4 pases seguidos",
      "Torneo de goles rápidos: 3 minutos, máximo posible",
      "2v2 con comodín que juega siempre con el equipo que tiene el balón",
      "1v1 en espacio reducido con 2 mini-porterías (ataca las dos, defiende las dos)",
    ] },
    { cat: "Juego posicional con superioridad", drills: ["3v1 en espacio reducido manteniendo posesión", "4v2 con salida obligatoria a la primera opción libre", "Rondo con superioridad y objetivo de romper líneas, no solo mantener"] },
    { cat: "Finalización desde banda y centro", drills: ["Recibir en banda + centro raso al primer palo", "Recibir en banda + regate + centro atrás", "Llegada desde segunda línea a rematar un centro"] },
    { cat: "Resistencia técnica bajo fatiga acumulada", drills: ["Circuito técnico completo tras 6 sprints previos", "Pase a pared manteniendo precisión en el minuto 20 de sesión intensa", "Definición como último ejercicio de una sesión larga, sin descanso previo"] },
    { cat: "Duelos físicos con balón", drills: ["Proteger balón mientras un compañero empuja con el hombro (dentro del reglamento)", "Ganar la posición antes de que llegue el balón (anticipación física)", "Aguantar el equilibrio tras un contacto leve y seguir conduciendo"] },
    { cat: "Básicos de base", drills: [
      "100 pases a pared (50 por pierna)",
      "Cone weave (slalom entre conos en línea) — 10 pasadas",
      "Tiros tras regate simple — 15 tiros",
      "Control + pase + tiro (cadena básica) — 15 reps",
      "Conducción recta cabeza arriba — 10 min",
      "Toques libres (juggling) — 5 min",
    ] },
    { cat: "Tiro — variedad de formatos", drills: [
      "Contrarreloj: máximo de tiros a puerta en 60 segundos",
      "Puntería a dianas (esquinas marcadas con conos) — 15 tiros",
      "Tiro tras carrera de 15m",
      "Tiro con oposición ligera (defensor al 50%)",
      "Competición de precisión: 10 tiros, puntos según la zona",
      "Tiro a la primera tras centro lateral",
      "Tiro desde fuera del área tras control orientado",
    ] },
    { cat: "Pase — variedad de formatos", drills: [
      "Pase a diana (aro o cono) a distancia creciente",
      "Pase por debajo de obstáculos (valla u otro cono a media altura)",
      "Pase en movimiento (sin parar de trotar) a un objetivo fijo",
      "Rotación de pase entre 3 dianas distintas sin repetir",
      "Pase contrarreloj: máximo de pases limpios en 45s",
      "Pase largo a diana móvil (objetivo que cambia de posición)",
    ] },
    { cat: "Regate — variedad de formatos", drills: [
      "Circuito de conos cronometrado (menor tiempo posible)",
      "Regate + definición inmediata a puerta",
      "Duelo corto 1v1 de 10 segundos, gana quien controla el balón al final",
      "Regate obligatorio con cambio de dirección cada 2 conos",
      "Regate bajo presión de tiempo (cuenta atrás de 5 segundos para decidir)",
    ] },
    { cat: "Control — variedad de formatos", drills: [
      "Control de balones lanzados a distintas alturas seguidas (bajo, medio, alto)",
      "Control-carrera-control (recibe, conduce 5m, vuelve a controlar un segundo pase)",
      "Control con lanzamiento sorpresa (sin avisar el lado)",
      "Control orientado contrarreloj: decidir el lado en menos de 1 segundo",
      "Serie de controles con pie alterno obligatorio",
    ] },
  ],
  gym: [
    { cat: "Tren inferior", drills: ["Sentadilla goblet", "Zancada búlgara", "Peso muerto rumano con mancuernas", "Step-up explosivo", "Hip thrust", "Zancada caminando con mancuernas", "Sentadilla a una pierna asistida"] },
    { cat: "Tren superior", drills: ["Jalón al pecho", "Remo unilateral", "Face pull con banda", "Press inclinado ligero", "Dead hang", "Press militar con mancuernas ligero", "Y-raises"] },
    { cat: "Potencia y pliometría", drills: ["Saltos al cajón bajo", "Saltos horizontales", "Drop jump", "Bounds", "Salto a una pierna", "Salto lateral con aterrizaje controlado", "Skipping con salto"] },
    { cat: "Core y anti-rotación", drills: ["Pallof press", "Plancha lateral", "Bird dog", "Dead bug", "Suitcase carry", "Giro con balón medicinal contra pared", "Rotación de tronco tumbado"] },
    { cat: "Prevención de lesiones", drills: ["Nordic curl", "Copenhagen plank", "Isométricos de cuello", "Equilibrio a una pierna", "Movilidad de cadera dirigida", "Equilibrio ojos cerrados", "Movilidad de tobillo en pared"] },
    { cat: "Agarre y estabilidad", drills: ["Farmer walk", "Suitcase carry", "Dead hang"] },
    { cat: "Movilidad articular", drills: ["Rotación de tronco", "Rotación sentado", "Flexo-abducción de cadera", "Camel-cat", "Cadena posterior", "Rotación de tórax"] },
    { cat: "Cuello y prevención cervical", drills: ["Isométricos de cuello en 4 direcciones", "Flexión de cuello controlada", "Rotación suave de cuello"] },
    { cat: "Fuerza excéntrica", drills: ["Sentadilla nórdica excéntrica lenta", "Bajada controlada de zancada (4 segundos)", "Descenso lento en step-down desde escalón"] },
    { cat: "Fuerza isométrica", drills: ["Sentadilla isométrica en pared 30-45s", "Plancha isométrica prolongada", "Puente de glúteo isométrico mantenido"] },
    { cat: "Estabilidad de rodilla y cadera", drills: ["Monopodal con perturbación (compañero empuja suave)", "Sentadilla a una pierna sobre superficie inestable", "Step-up lateral controlado"] },
    { cat: "Respiración y activación", drills: ["Respiración diafragmática antes de entrenar", "Activación de glúteo con banda antes de sentadillas", "Movilidad torácica con rotación"] },
    { cat: "Fuerza reactiva", drills: ["Salto con contramovimiento repetido (rebote continuo)", "Multisaltos horizontales encadenados", "Salto a caja con salida inmediata en sprint"] },
    { cat: "Resistencia muscular localizada", drills: ["Sentadilla goblet a repeticiones altas (20+) con carga ligera", "Zancadas continuas sin pausa 1 minuto", "Plancha con circuito de variantes seguidas sin descanso"] },
    { cat: "Tren inferior unilateral avanzado", drills: ["Sentadilla búlgara con salto", "Peso muerto a una pierna con rotación de tronco", "Zancada lateral con carga"] },
    { cat: "Movilidad de hombro (portero/juego aéreo)", drills: ["Rotación externa de hombro con banda", "Movilidad de manguito rotador", "Círculos de brazo con carga ligera"] },
    { cat: "Activación de glúteo específica", drills: ["Puente de glúteo a una pierna", "Almeja con banda elástica", "Marcha lateral con banda en rodillas"] },
  ],
  mental: [
    { cat: "Visualización", drills: ["Visualizar recibir-girar-decidir antes de dormir", "Visualizar la primera jugada del partido", "Respiración 4-4-6 antes de competir"] },
    { cat: "Autoevaluación", drills: ["3 cosas bien / 1 error / cómo corregirlo", "Check-in semanal de aceptación de crítica", "Diario de una frase tras cada entreno"] },
    { cat: "Gestión de presión", drills: ["Rutina pre-partido fija (mismos pasos siempre)", "Respiración de reset tras un error en el campo", "Foco en la siguiente acción, no en la última", "Regla de los 5 segundos de frustración máxima"] },
    { cat: "Confianza", drills: ["Recordar un acierto concreto antes de salir a jugar", "Hablar con el entrenador tras banquillo/mal partido, sin excusas", "Anotar progreso mensual, no solo semanal", "Banco de confianza: 3 momentos buenos del mes"] },
    { cat: "Concentración", drills: ["Foco en un solo objetivo por partido (ej. 'hoy: escanear siempre')", "Ejercicio de atención plena 3 min antes de entrenar", "Eliminar el móvil 30 min antes de competir"] },
    { cat: "Liderazgo y comunicación", drills: ["Dar una instrucción clara en voz alta cada rondo", "Animar a un compañero tras su error, no solo tras el propio", "Pedir el balón en voz alta siempre que esté libre"] },
    { cat: "Rutinas de activación", drills: ["Frase de activación propia antes de saltar al campo", "Gesto físico de activación (palmada, salto) antes de empezar", "Últimos 5 minutos antes del partido siempre iguales"] },
    { cat: "Manejo de expectativas", drills: ["Separar 'lo que depende de mí' de 'lo que no depende de mí' antes de un partido importante", "Escribir el objetivo del partido en una sola frase realista", "Recordar que un mal partido no borra los buenos anteriores"] },
    { cat: "Recuperación mental post-derrota", drills: ["Esperar 24h antes de analizar en frío una derrota o mal partido", "Separar el resultado del rendimiento individual al autoevaluarse", "Escribir 1 aprendizaje concreto antes de pasar página"] },
    { cat: "Autoinstrucciones en el campo", drills: ["Frase corta para repetirse antes de cada recepción bajo presión ('cabeza arriba')", "Autoinstrucción tras un error ('siguiente jugada')", "Recordatorio verbal propio del objetivo técnico del día"] },
  ],
  video: [
    { cat: "Modelo de referencia", drills: ["Clips de Pedri: orientación antes de recibir", "Clips de Rodri: protección de balón de espaldas", "Clips de Fabián: llegada desde segunda línea"] },
    { cat: "Autoanálisis", drills: ["Ver el propio partido siguiendo solo tus acciones sin balón", "Anotar 2 aciertos + 1 error por partido", "Comparar un mismo gesto técnico propio en dos partidos distintos"] },
    { cat: "Análisis táctico", drills: ["Seguir solo al mediocentro rival durante 10 minutos", "Identificar el patrón de presión del equipo contrario", "Anotar cuándo el equipo propio pierde la posición"] },
    { cat: "Análisis de rival", drills: ["Ver el último partido del próximo rival, centrado en su mediocentro", "Anotar si presiona alto o espera", "Identificar 1 patrón claro a aprovechar"] },
    { cat: "Balón parado (vídeo)", drills: ["Ver cómo se coloca el equipo propio en córners a favor", "Ver cómo defiende el equipo propio los córners en contra", "Analizar la barrera en faltas cerca del área"] },
    { cat: "Comparativa de progreso", drills: ["Comparar el mismo gesto técnico propio con 2 meses de diferencia", "Guardar un clip mensual de un gesto que se esté trabajando", "Anotar qué cambió y qué sigue igual"] },
    { cat: "Aprendizaje por observación", drills: ["Ver un partido completo de un mediocentro profesional sin comentarios, solo observando movimientos", "Elegir un gesto concreto de un jugador de referencia e intentar copiarlo esa semana", "Ver la misma jugada 3 veces: primero el balón, luego el jugador de referencia, luego el espacio libre"] },
    { cat: "Autoanálisis físico", drills: ["Grabar un sprint propio y comparar la técnica de carrera con un vídeo de referencia", "Grabar el gesto de un giro y revisar el apoyo del pie", "Grabar la definición y revisar la posición del cuerpo al golpear"] },
  ],
  recuperacion: [
    { cat: "Movilidad", drills: ["Movilidad de cadera dirigida", "Movilidad de tobillo", "Movilidad de columna torácica"] },
    { cat: "Recuperación activa", drills: ["Piscina / nado suave", "Paseo a ritmo tranquilo", "Bici suave 10-15 min"] },
    { cat: "Sueño y descanso", drills: ["Rutina fija de hora de dormir", "Apagar pantallas 30 min antes", "Siesta corta (20 min) los días de doble sesión"] },
    { cat: "Autocuidado", drills: ["Estiramiento guiado 10 min", "Sauna corta y puntual (con supervisión)", "Hidratación programada durante el día"] },
    { cat: "Liberación y protocolos", drills: ["Foam roller en cuádriceps e isquios", "Protocolo postpartido (hidratación + comida + piernas en alto)", "Estiramiento activo (no estático largo) tras entrenar"] },
  ],
};
const LIBRARY = TOOLBOX.futbol;

// ============ HELPERS ============
function levelFromXp(xp) {
  const level = Math.min(100, Math.floor(xp / 150) + 1);
  const xpIntoLevel = xp % 150;
  return { level, xpIntoLevel, xpForNext: 150 };
}

function computeStreak(activityDates) {
  const set = new Set(activityDates);
  let streak = 0;
  let d = new Date();
  while (true) {
    const key = d.toISOString().slice(0, 10);
    if (set.has(key)) { streak++; d.setDate(d.getDate() - 1); }
    else break;
  }
  return streak;
}

function todayKey() { return new Date().toISOString().slice(0, 10); }

// ============ MINI ENTRENADOR (100% local, sin llamadas a internet) ============
const KEYWORD_TIPS = [
  { words: ["cansad", "agotad", "fatiga"], tip: "La fatiga acumulada es la primera señal de que toca bajar volumen esta semana, no de que hay que 'aguantar'. Revisa tus horas de sueño de los últimos días." },
  { words: ["dolor", "molestia", "duele"], tip: "Cualquier dolor articular que dure más de 48h se comunica al fisioterapeuta antes de seguir entrenando a través de él. No es debilidad, es sentido común." },
  { words: ["nervios", "presión", "miedo a fallar"], tip: "Los nervios antes de competir son normales incluso en profesionales. Lo que marca la diferencia es la rutina de visualización antes del partido — no te la saltes justo cuando más falta hace." },
  { words: ["error", "fallé", "perdí el balón", "mal partido"], tip: "Un error identificado por ti mismo vale más que diez elogios vacíos. Anótalo en el autoanálisis del viernes y trabaja específicamente eso la semana que viene." },
  { words: ["gol", "asistencia", "bien", "genial", "top"], tip: "Bien — pero un buen partido puntual no cambia el nivel de base. Lo que sí lo cambia es que esto se repita durante semanas, no solo hoy." },
  { words: ["titular", "banquillo", "suplente"], tip: "Ser suplente no es un juicio definitivo sobre tu nivel, es información sobre lo que el entrenador valora ahora mismo. Pregúntale directamente qué necesita ver de ti para darte más minutos." },
];

function localCoachFeedback({ rating, note, duration }) {
  const lower = (note || "").toLowerCase();
  const matched = KEYWORD_TIPS.filter((k) => k.words.some((w) => lower.includes(w)));
  const openers = {
    flojo: "Días así pasan. Lo importante es qué haces con la información, no cómo te sientes ahora mismo.",
    normal: "Un entreno normal no es ni un fracaso ni un logro — es la base sobre la que se construye todo lo demás.",
    bien: "Bien, pero que esto sea la normalidad y no la excepción es lo que realmente importa.",
    top: "Aprovecha esta sensación para analizar qué hiciste distinto hoy y repetirlo, no solo para disfrutarla.",
  };
  const opener = openers[rating] || openers.normal;
  const mins = Number(duration) || 0;
  let durationNote = "";
  if (mins > 0 && mins < 40) durationNote = "Una sesión corta también cuenta, sobre todo si fue de calidad — pero vigila que no se convierta en la norma de la semana.";
  else if (mins >= 150) durationNote = "Más de 2h30 en una sola sesión ya empieza a ser volumen de adulto, no de cadete — revisa que no sea a costa del sueño o la recuperación.";
  const tips = matched.length > 0
    ? matched.map((m) => m.tip).slice(0, 2).join("\n\n")
    : "Sigue registrando con sinceridad — con más entradas podré darte observaciones más afinadas sobre patrones (por ejemplo, si rindes peor los días después de dormir poco).";
  return [opener, durationNote, tips].filter(Boolean).join("\n\n");
}

function localMatchFeedback(form) {
  const parts = [];
  const minutes = Number(form.minutes) || 0;
  if (minutes > 0 && minutes < 30) {
    parts.push(`Con ${form.minutes || 0} minutos jugados, el foco de la semana debería ser entender con el entrenador qué necesita ver de ti para ganar más confianza, no solo entrenar más fuerte.`);
  } else if (minutes >= 60) {
    parts.push(`${form.minutes} minutos es carga real de partido — asegúrate de que la recuperación (sueño, movilidad) esta semana esté a la altura de esos minutos.`);
  }
  if (form.errors && form.errors.trim()) {
    parts.push(`Sobre el error que identificas ("${form.errors.trim()}"): elige un único bloque de la caja de herramientas de fútbol que ataque directamente eso, y repítelo 2-3 veces esta semana antes de pasar a otra cosa.`);
  }
  if (form.aciertos && form.aciertos.trim()) {
    parts.push(`El acierto que mencionas ("${form.aciertos.trim()}") merece reforzarse a propósito, no solo celebrarse: mételo como bloque fijo en tu próxima sesión de fútbol.`);
  }
  if (parts.length === 0) {
    parts.push("Registra minutos, errores y aciertos concretos la próxima vez — con datos vagos el feedback también lo será.");
  }
  return parts.join("\n\n");
}

function localCanteraEvaluation({ gami, clubEntries, statsLog }) {
  const lines = [];
  lines.push(gami.streak >= 14
    ? `1. ¿Subiría de categoría ahora mismo? Con ${gami.streak} días seguidos de constancia registrada, el hábito de trabajo está — pero esto solo lo confirma un entrenador viéndote en directo, no esta app.`
    : `1. ¿Subiría de categoría ahora mismo? Con una racha de ${gami.streak} días, todavía no hay suficiente constancia registrada como para que un seleccionador real lo valore como consolidado.`);
  lines.push(gami.sessionsDone >= 20
    ? `2. ¿Sería titular? Ha completado ${gami.sessionsDone} sesiones — eso es una base de trabajo seria. La titularidad depende también de decisiones tácticas del entrenador de club que esta app no puede evaluar.`
    : `2. ¿Sería titular? Con ${gami.sessionsDone} sesiones completadas de momento, aún es pronto para que eso se traduzca en minutos de titular.`);
  lines.push(clubEntries.length >= 5
    ? "3. ¿Qué le falta? Sigue registrando después de cada entreno de club con el mismo nivel de sinceridad — es lo que más rápido revela patrones reales de mejora."
    : "3. ¿Qué le falta? Sobre todo, más registros de entrenos de club: con menos de 5 entradas es difícil identificar patrones reales.");
  lines.push("4. ¿Qué nivel tiene ahora mismo, de forma realista? Esta app puede seguir constancia y hábitos, pero el nivel técnico-táctico real solo lo puede valorar quien te ve entrenar y competir en persona — pregúntaselo directamente a tu entrenador de club, con esta misma honestidad.");
  return lines.join("\n\n");
}

// ============ CONFETTI ============
function Confetti({ show }) {
  if (!show) return null;
  const pieces = Array.from({ length: 28 });
  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      {pieces.map((_, i) => {
        const left = Math.random() * 100;
        const delay = Math.random() * 0.3;
        const dur = 1.1 + Math.random() * 0.6;
        const color = [C.gold, C.chalk, "#7BAE7F", "#E07856"][i % 4];
        return (
          <div key={i} style={{
            position: "absolute", left: `${left}%`, top: "-10px", width: "8px", height: "8px",
            background: color, borderRadius: "2px",
            animation: `fall ${dur}s ease-in ${delay}s forwards`,
          }} />
        );
      })}
      <style>{`@keyframes fall { to { transform: translateY(100vh) rotate(360deg); opacity: 0.3; } }`}</style>
    </div>
  );
}

// ============ SESSION CARD ============
function SessionCard({ session, checks, onToggle, onRate, customItems, onSaveCustomItems, onDeleteSession, isCustom, accent }) {
  const [showInfo, setShowInfo] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [draftItems, setDraftItems] = useState(null);
  const today = todayKey();
  const effectiveItems = customItems || session.items;
  const done = effectiveItems.filter((_, i) => checks[`${session.id}:${i}:${today}`]).length;
  const total = effectiveItems.length;
  const complete = total > 0 && done === total;

  const startEdit = () => { setDraftItems([...effectiveItems]); setEditMode(true); setShowInfo(false); };
  const cancelEdit = () => { setDraftItems(null); setEditMode(false); };
  const saveEdit = () => {
    const cleaned = draftItems.map((s) => s.trim()).filter((s) => s.length > 0);
    onSaveCustomItems(session.id, cleaned);
    setDraftItems(null);
    setEditMode(false);
  };
  const updateDraft = (i, value) => setDraftItems((prev) => prev.map((v, idx) => (idx === i ? value : v)));
  const removeDraft = (i) => setDraftItems((prev) => prev.filter((_, idx) => idx !== i));
  const addDraft = () => setDraftItems((prev) => [...prev, ""]);
  const resetToDefault = () => { onSaveCustomItems(session.id, null); setDraftItems([...session.items]); };

  return (
    <div style={{ background: C.panel, border: `1px solid ${C.line}`, borderLeft: `4px solid ${accent || C.gold}`, boxShadow: "0 1px 3px rgba(16,20,26,0.04)" }} className="rounded-2xl p-4 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div>
          <span style={{ color: C.gold, letterSpacing: "0.1em" }} className="text-[10px] uppercase font-bold">{session.day}</span>
          <div style={{ color: C.chalk }} className="text-base font-bold leading-tight">{session.title}</div>
          <div className="flex items-center gap-2 mt-1 flex-wrap">
            <span style={{ color: C.chalkSoft }} className="text-xs flex items-center gap-1"><Clock size={11} /> {session.dur}</span>
            <span style={{ color: complete ? C.gold : C.chalkSoft }} className="text-xs font-semibold">{done}/{total} hoy</span>
            {complete && <div style={{ background: C.goldSoft, color: C.gold }} className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full">Completado</div>}
            {(customItems || isCustom) && <div style={{ background: C.panelSoft, color: C.chalkSoft, border: `1px solid ${C.line}` }} className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full">Personalizada</div>}
          </div>
          {session.objetivo && (
            <div className="mt-1.5">
              <span style={{ color: accent || C.gold }} className="text-[10px] uppercase font-bold">Objetivo: </span>
              <span style={{ color: C.chalk }} className="text-xs">{session.objetivo}</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex gap-2">
        <button onClick={() => (editMode ? cancelEdit() : startEdit())} style={{ background: editMode ? C.gold : C.panelSoft, color: editMode ? C.bg : C.gold, border: `1px solid ${C.gold}` }} className="flex-1 rounded-full py-2 text-xs font-bold uppercase flex items-center justify-center gap-1">
          <Pencil size={13} /> {editMode ? "Cancelar edición" : "Editar"}
        </button>
        <button onClick={() => setShowInfo(!showInfo)} style={{ background: showInfo ? C.gold : C.panelSoft, color: showInfo ? C.bg : C.gold, border: `1px solid ${C.gold}` }} className="flex-1 rounded-full py-2 text-xs font-bold uppercase flex items-center justify-center gap-1">
          <Info size={13} /> {showInfo ? "Ocultar" : "Detalles"}
        </button>
        {isCustom && (
          <button onClick={() => onDeleteSession(session.id)} style={{ color: C.danger, border: `1px solid ${C.danger}` }} className="w-9 rounded-full flex items-center justify-center shrink-0">
            <Trash2 size={14} />
          </button>
        )}
      </div>

      {showInfo && !editMode && (
        <div className="flex flex-col gap-2 py-2 rounded-xl px-3" style={{ background: C.panelSoft, border: `1px solid ${C.line}` }}>
          {session.why && <InfoLine icon={Target} label="Por qué" text={session.why} />}
          {session.errors && <InfoLine icon={AlertTriangle} label="Errores comunes" text={session.errors} />}
          {session.measure && <InfoLine icon={Gauge} label="Cómo medir" text={session.measure} />}
          {session.musculos && <InfoLine icon={Dumbbell} label="Músculos" text={session.musculos} />}
          {session.transferencia && <InfoLine icon={TrendingUp} label="Transferencia al partido" text={session.transferencia} />}
          {session.pro && <InfoLine icon={Trophy} label="Lo que hacen en canteras de élite" text={session.pro} />}
        </div>
      )}

      {session.warmup && !editMode && (
        <div>
          <span style={{ color: C.gold }} className="text-[10px] uppercase font-bold">Calentamiento fijo</span>
          <ul className="mt-1 flex flex-col gap-1">
            {session.warmup.map((w, i) => <li key={i} style={{ color: C.chalkSoft }} className="text-xs">• {w}</li>)}
          </ul>
        </div>
      )}

      {!editMode && (
        <div className="flex flex-col gap-2">
          {effectiveItems.map((item, idx) => (
            <ExerciseRow key={idx} sessionId={session.id} idx={idx} item={item} checks={checks} onToggle={onToggle} onRate={onRate} total={total} />
          ))}
        </div>
      )}

      {editMode && (
        <div className="flex flex-col gap-3">
          <div style={{ background: C.panelSoft, border: `1px solid ${C.line}` }} className="rounded-xl p-3">
            <p style={{ color: C.chalkSoft }} className="text-xs leading-relaxed">
              Edita series/repeticiones o el ejercicio, borra lo que no quieras, o añade uno nuevo.
            </p>
          </div>
          <div className="flex flex-col gap-2">
            {draftItems.map((item, i) => (
              <div key={i} className="flex items-center gap-2">
                <input value={item} onChange={(e) => updateDraft(i, e.target.value)} style={{ background: C.bg, color: C.chalk, border: `1px solid ${C.line}` }} className="flex-1 rounded-lg px-3 py-2 text-sm" />
                <button onClick={() => removeDraft(i)} style={{ color: C.danger }} className="w-8 h-8 rounded-full flex items-center justify-center shrink-0">
                  <Trash2 size={15} />
                </button>
              </div>
            ))}
          </div>
          <button onClick={addDraft} style={{ color: C.gold, border: `1px dashed ${C.gold}` }} className="rounded-lg py-2 text-sm font-semibold flex items-center justify-center gap-1">
            <Plus size={14} /> Añadir ejercicio
          </button>
          <div className="flex gap-2 mt-1">
            <button onClick={saveEdit} style={{ background: C.gold, color: C.bg }} className="flex-1 rounded-full py-2.5 font-bold uppercase text-sm flex items-center justify-center gap-1">
              <Save size={14} /> Guardar
            </button>
            <button onClick={cancelEdit} style={{ background: C.panelSoft, color: C.chalkSoft, border: `1px solid ${C.line}` }} className="rounded-full px-4 py-2.5 font-bold uppercase text-sm">
              Cancelar
            </button>
          </div>
          {customItems && (
            <button onClick={resetToDefault} style={{ color: C.chalkSoft }} className="text-xs underline text-center mt-1">
              Restaurar la versión original de esta rutina
            </button>
          )}
        </div>
      )}

      {session.cooldown && !editMode && (
        <div>
          <span style={{ color: C.gold }} className="text-[10px] uppercase font-bold">Vuelta a la calma</span>
          <ul className="mt-1 flex flex-col gap-1">
            {session.cooldown.map((w, i) => <li key={i} style={{ color: C.chalkSoft }} className="text-xs">• {w}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
}

const FEELINGS = [
  { v: "dificil", emoji: "😅", label: "Difícil" },
  { v: "normal", emoji: "🙂", label: "Normal" },
  { v: "facil", emoji: "💪", label: "Fácil" },
];

function ExerciseRow({ sessionId, idx, item, checks, onToggle, onRate, total }) {
  const today = todayKey();
  const key = `${sessionId}:${idx}:${today}`;
  const checked = !!checks[key];
  const rating = checks[`${key}:rating`];
  const [askRating, setAskRating] = useState(false);

  const handleToggle = () => {
    const willBeChecked = !checked;
    onToggle(sessionId, idx, total, today);
    if (willBeChecked) setAskRating(true);
    else setAskRating(false);
  };

  const handleRate = (v) => {
    onRate(sessionId, idx, today, v);
    setAskRating(false);
  };

  return (
    <div style={{ background: checked ? C.panelSoft : C.panel, border: `1px solid ${C.line}` }} className="rounded-xl px-3 py-2.5 flex flex-col gap-2">
      <div className="flex items-center gap-3">
        <span style={{ color: C.chalk }} className="text-sm flex-1">{item}</span>
        <button
          onClick={handleToggle}
          style={{ background: checked ? C.gold : "transparent", color: checked ? C.bg : C.gold, border: `1.5px solid ${C.gold}` }}
          className="px-3 py-1.5 rounded-full text-xs font-bold uppercase shrink-0 flex items-center gap-1"
        >
          {checked ? <Check size={12} strokeWidth={3} /> : null}
          {checked ? "Hecho" : "Marcar"}
        </button>
      </div>
      {checked && rating && (
        <span style={{ color: C.chalkSoft }} className="text-xs">
          {FEELINGS.find((f) => f.v === rating)?.emoji} {FEELINGS.find((f) => f.v === rating)?.label}
        </span>
      )}
      {checked && !rating && askRating && (
        <div className="flex gap-2">
          <span style={{ color: C.chalkSoft }} className="text-xs self-center">¿Qué tal?</span>
          {FEELINGS.map((f) => (
            <button key={f.v} onClick={() => handleRate(f.v)} style={{ background: C.panel, border: `1px solid ${C.line}` }} className="px-2 py-1 rounded-full text-xs">
              {f.emoji} {f.label}
            </button>
          ))}
        </div>
      )}
      {checked && !rating && !askRating && (
        <button onClick={() => setAskRating(true)} style={{ color: C.chalkSoft }} className="text-xs text-left underline">¿Qué tal te fue?</button>
      )}
    </div>
  );
}

function InfoLine({ icon: Icon, label, text }) {
  return (
    <div className="flex gap-2 items-start">
      <Icon size={14} style={{ color: C.gold }} className="mt-0.5 shrink-0" />
      <p style={{ color: C.chalkSoft }} className="text-xs leading-relaxed">
        <span style={{ color: C.chalk }} className="font-semibold">{label}: </span>{text}
      </p>
    </div>
  );
}

function IntroCard({ text, sub }) {
  return (
    <div className="h-screen w-full shrink-0 snap-start flex flex-col justify-center px-6" style={{ background: C.panelSoft }}>
      <Info size={24} style={{ color: C.gold }} className="mb-3" />
      <p style={{ color: C.chalk }} className="text-base leading-relaxed">{text}</p>
      {sub && <p style={{ color: C.chalkSoft }} className="text-sm mt-3">{sub}</p>}
      <p style={{ color: C.chalkSoft }} className="text-xs mt-6">Desliza hacia arriba ↑</p>
    </div>
  );
}

// ============ RUTINAS TAB (swipeable feed, sub nav) ============
function NewSessionForm({ onCreate, onCancel }) {
  const [title, setTitle] = useState("");
  const [day, setDay] = useState("");
  const [dur, setDur] = useState("");
  const [itemsText, setItemsText] = useState("");

  const submit = () => {
    if (!title.trim() || !itemsText.trim()) return;
    const items = itemsText.split("\n").map((s) => s.trim()).filter(Boolean);
    onCreate({
      id: `custom-${Date.now()}`,
      day: day.trim() || "Personalizada",
      title: title.trim(),
      dur: dur.trim() || "—",
      items,
    });
  };

  return (
    <div style={{ background: C.panel, border: `1px solid ${C.gold}` }} className="rounded-2xl p-4 flex flex-col gap-3">
      <span style={{ color: C.chalk }} className="text-sm font-bold uppercase">Nueva rutina</span>
      <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Título (ej. Trabajo de pie no dominante)"
        style={{ background: C.bg, color: C.chalk, border: `1px solid ${C.line}` }} className="rounded-lg px-3 py-2 text-sm" />
      <div className="grid grid-cols-2 gap-3">
        <input value={day} onChange={(e) => setDay(e.target.value)} placeholder="Día/frecuencia (ej. Martes)"
          style={{ background: C.bg, color: C.chalk, border: `1px solid ${C.line}` }} className="rounded-lg px-3 py-2 text-sm" />
        <input value={dur} onChange={(e) => setDur(e.target.value)} placeholder="Duración (ej. 30 min)"
          style={{ background: C.bg, color: C.chalk, border: `1px solid ${C.line}` }} className="rounded-lg px-3 py-2 text-sm" />
      </div>
      <textarea value={itemsText} onChange={(e) => setItemsText(e.target.value)} placeholder={"Un ejercicio por línea, por ejemplo:\nPase interior pie izquierdo — 100 reps\nConducción con pie izquierdo — 15 min"}
        rows={5} style={{ background: C.bg, color: C.chalk, border: `1px solid ${C.line}` }} className="rounded-xl px-3 py-2 text-sm resize-none" />
      <div className="flex gap-2">
        <button onClick={submit} disabled={!title.trim() || !itemsText.trim()} style={{ background: (!title.trim() || !itemsText.trim()) ? C.line : C.gold, color: C.bg }} className="flex-1 rounded-full py-2.5 font-bold uppercase text-sm">
          Crear rutina
        </button>
        <button onClick={onCancel} style={{ background: C.panelSoft, color: C.chalkSoft, border: `1px solid ${C.line}` }} className="rounded-full px-4 py-2.5 font-bold uppercase text-sm">
          Cancelar
        </button>
      </div>
    </div>
  );
}

function NewCategoryForm({ onCreate, onCancel }) {
  const [label, setLabel] = useState("");
  const submit = () => {
    if (!label.trim()) return;
    const key = `custom-${label.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now()}`;
    onCreate({ key, label: label.trim() });
  };
  return (
    <div style={{ background: C.panel, border: `1px solid ${C.gold}` }} className="rounded-2xl p-4 flex flex-col gap-3">
      <span style={{ color: C.chalk }} className="text-sm font-bold uppercase">Nuevo apartado</span>
      <input value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Nombre (ej. Porteros, Balón parado...)"
        style={{ background: C.bg, color: C.chalk, border: `1px solid ${C.line}` }} className="rounded-lg px-3 py-2 text-sm" />
      <div className="flex gap-2">
        <button onClick={submit} disabled={!label.trim()} style={{ background: !label.trim() ? C.line : C.gold, color: C.bg }} className="flex-1 rounded-full py-2.5 font-bold uppercase text-sm">Crear apartado</button>
        <button onClick={onCancel} style={{ background: C.panelSoft, color: C.chalkSoft, border: `1px solid ${C.line}` }} className="rounded-full px-4 py-2.5 font-bold uppercase text-sm">Cancelar</button>
      </div>
    </div>
  );
}

function CategoryTile({ catKey, cat, sessionsCount, doneToday, totalToday, onClick }) {
  const accent = cat.accent || C.gold;
  const pct = totalToday > 0 ? Math.round((doneToday / totalToday) * 100) : 0;
  const Icon = cat.icon;
  return (
    <button onClick={onClick} style={{ background: C.panel, border: `1px solid ${C.line}`, boxShadow: "0 1px 3px rgba(16,20,26,0.05)" }} className="rounded-2xl p-4 flex flex-col gap-3 text-left">
      <div className="flex items-center justify-between">
        <div style={{ background: `${accent}18`, color: accent }} className="w-11 h-11 rounded-xl flex items-center justify-center">
          <Icon size={20} />
        </div>
        <div
          style={{ background: `conic-gradient(${accent} ${pct}%, ${C.line} ${pct}%)` }}
          className="w-9 h-9 rounded-full flex items-center justify-center"
        >
          <div style={{ background: C.panel }} className="w-7 h-7 rounded-full flex items-center justify-center">
            <span style={{ color: accent }} className="text-[9px] font-black">{pct}%</span>
          </div>
        </div>
      </div>
      <div>
        <div style={{ color: C.chalk }} className="text-sm font-bold">{cat.label}</div>
        <div style={{ color: C.chalkSoft }} className="text-xs">{sessionsCount} sesiones · {doneToday}/{totalToday} hoy</div>
      </div>
    </button>
  );
}

function RutinasTab({ checks, onToggle, onRate, customSessions, onSaveCustomItems, customCategories, onAddCategory, customSessionsList, onAddSession, onDeleteSession }) {
  const [sub, setSub] = useState(null); // null = vista galería
  const [showNewSession, setShowNewSession] = useState(false);
  const [showNewCategory, setShowNewCategory] = useState(false);
  const listRef = useRef(null);
  const today = todayKey();

  const allCategories = { ...CATEGORIES, ...Object.fromEntries(customCategories.map((c) => [c.key, { label: c.label, icon: Star, data: [], accent: "#6B7280" }])) };

  const sessionsFor = (key) => {
    const cat = allCategories[key];
    return [...(cat.data || []), ...(customSessionsList[key] || [])];
  };

  const todayProgress = (key) => {
    const sessions = sessionsFor(key);
    let done = 0, total = 0;
    sessions.forEach((s) => {
      const items = customSessions[s.id] || s.items;
      total += items.length;
      done += items.filter((_, i) => checks[`${s.id}:${i}:${today}`]).length;
    });
    return { done, total };
  };

  const openCategory = (key) => { setSub(key); setShowNewSession(false); };
  const backToGrid = () => setSub(null);

  if (!sub) {
    return (
      <div className="h-full w-full overflow-y-auto pt-16 px-4 pb-24">
        <h1 style={{ color: C.chalk }} className="text-xl font-black uppercase mb-1">Rutinas</h1>
        <p style={{ color: C.chalkSoft }} className="text-xs mb-4">Elige un apartado para entrenar.</p>
        <div className="grid grid-cols-2 gap-3">
          {Object.entries(allCategories).map(([key, c]) => {
            const sessions = sessionsFor(key);
            const { done, total } = todayProgress(key);
            return (
              <CategoryTile key={key} catKey={key} cat={c} sessionsCount={sessions.length} doneToday={done} totalToday={total} onClick={() => openCategory(key)} />
            );
          })}
          <button onClick={() => setShowNewCategory(true)} style={{ border: `1.5px dashed ${C.gold}`, color: C.gold }} className="rounded-2xl p-4 flex flex-col items-center justify-center gap-2 min-h-[112px]">
            <Plus size={22} />
            <span className="text-xs font-bold uppercase">Nuevo apartado</span>
          </button>
        </div>
        {showNewCategory && (
          <div className="mt-3">
            <NewCategoryForm onCreate={(c) => { onAddCategory(c); setShowNewCategory(false); }} onCancel={() => setShowNewCategory(false)} />
          </div>
        )}
      </div>
    );
  }

  const cat = allCategories[sub] || allCategories.gym;
  const allSessions = sessionsFor(sub);
  const accent = cat.accent || C.gold;

  return (
    <div className="h-full w-full flex flex-col">
      <div className="pt-16 px-4 pb-3 shrink-0 flex items-center gap-3">
        <button onClick={backToGrid} style={{ background: C.panel, border: `1px solid ${C.line}` }} className="w-9 h-9 rounded-full flex items-center justify-center shrink-0">
          <ChevronDown size={16} style={{ color: C.chalkSoft, transform: "rotate(90deg)" }} />
        </button>
        <div style={{ background: `${accent}18`, color: accent }} className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0">
          <cat.icon size={17} />
        </div>
        <div>
          <div style={{ color: C.chalk }} className="text-base font-bold">{cat.label}</div>
          <div style={{ color: C.chalkSoft }} className="text-xs">{allSessions.length} sesiones</div>
        </div>
      </div>

      <div ref={listRef} className="flex-1 overflow-y-auto px-4 pb-24 flex flex-col gap-3">
        {sub === "futbol" && (
          <div style={{ background: `${accent}10`, border: `1px solid ${accent}40` }} className="rounded-2xl p-4">
            <span style={{ color: accent }} className="text-[10px] uppercase font-bold">Calentamiento fijo — hazlo siempre primero</span>
            <ul className="mt-2 flex flex-col gap-1">
              {FUTBOL_WARMUP.map((w, i) => <li key={i} style={{ color: C.chalk }} className="text-sm">• {w}</li>)}
            </ul>
          </div>
        )}
        {allSessions.map((session) => (
          <SessionCard
            key={session.id}
            session={session}
            checks={checks}
            onToggle={onToggle}
            onRate={onRate}
            customItems={customSessions[session.id] || null}
            onSaveCustomItems={onSaveCustomItems}
            onDeleteSession={onDeleteSession}
            isCustom={session.id.startsWith("custom-")}
            accent={accent}
          />
        ))}

        {showNewSession ? (
          <NewSessionForm onCreate={(s) => { onAddSession(sub, s); setShowNewSession(false); }} onCancel={() => setShowNewSession(false)} />
        ) : (
          <button onClick={() => setShowNewSession(true)}
            style={{ color: accent, border: `1px dashed ${accent}` }}
            className="rounded-2xl py-4 text-sm font-bold uppercase flex items-center justify-center gap-2">
            <Plus size={16} /> Nueva rutina en {cat.label}
          </button>
        )}
      </div>
    </div>
  );
}

// ============ DASHBOARD TAB ============
function Dashboard({ profile, setProfile, gami, objectives, toggleObjective, weeklyPlan, togglePlanItem, notes, clubEntries, statsLog, setActive, exportBackup, importBackup }) {
  const fileRef = useRef(null);
  const backupFileRef = useRef(null);
  const [importStatus, setImportStatus] = useState(null); // "ok" | "error" | null
  const { level, xpIntoLevel, xpForNext } = levelFromXp(gami.xp);
  const pct = Math.round((xpIntoLevel / xpForNext) * 100);
  const objDone = OBJECTIVES.filter((o) => objectives[o.id]).length;
  const today = currentWeekday();
  const todayPlan = weeklyPlan[today] || [];
  const lastEntry = clubEntries[0];
  const lastStat = statsLog[statsLog.length - 1];

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    importBackup(file, (success) => {
      setImportStatus(success ? "ok" : "error");
      setTimeout(() => setImportStatus(null), 4000);
    });
    e.target.value = "";
  };

  const handlePhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setProfile((p) => ({ ...p, photo: reader.result }));
    reader.readAsDataURL(file);
  };

  const field = (key, label, placeholder = "") => (
    <label className="flex flex-col gap-1">
      <span style={{ color: C.chalkSoft }} className="text-[10px] uppercase">{label}</span>
      <input value={profile[key] || ""} onChange={(e) => setProfile((p) => ({ ...p, [key]: e.target.value }))}
        placeholder={placeholder} style={{ background: C.panel, color: C.chalk, border: `1px solid ${C.line}` }}
        className="rounded-lg px-3 py-2 text-sm" />
    </label>
  );

  return (
    <div className="h-full w-full overflow-y-auto px-4 pt-16 pb-24 flex flex-col gap-5">
      {/* Profile card */}
      <div style={{ background: C.panel, border: `1px solid ${C.line}` }} className="rounded-2xl p-4 flex gap-4 items-center">
        <button onClick={() => fileRef.current?.click()} style={{ background: C.panelSoft, border: `2px dashed ${C.line}` }} className="w-16 h-16 rounded-full flex items-center justify-center shrink-0 overflow-hidden">
          {profile.photo ? <img src={profile.photo} alt="Andrés" className="w-full h-full object-cover" /> : <Camera size={20} style={{ color: C.chalkSoft }} />}
        </button>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handlePhoto} />
        <div className="flex-1">
          <div style={{ color: C.chalk }} className="text-lg font-black uppercase">{profile.name || "Andrés"}</div>
          <div style={{ color: C.chalkSoft }} className="text-xs">{profile.position || "Mediocentro"} · {profile.club || "RC Alcobendas"}</div>
          <div style={{ color: C.gold }} className="text-xs font-bold mt-1">Nivel {level} · {gami.xp} XP</div>
        </div>
      </div>

      {/* Perfil personal ampliado */}
      <div style={{ background: C.panel, border: `1px solid ${C.line}` }} className="rounded-2xl p-4">
        <span style={{ color: C.chalk }} className="text-sm font-bold uppercase">Perfil personal</span>
        <div className="grid grid-cols-2 gap-3 mt-3">
          {field("name", "Nombre")}
          {field("age", "Edad", "13")}
          {field("category", "Categoría", "Cadete 1º año")}
          {field("club", "Club", "RC Alcobendas")}
          {field("position", "Posición", "Mediocentro")}
          {field("number", "Dorsal", "5")}
          {field("height", "Altura", "1,61 m")}
          {field("weight", "Peso", "43 kg")}
          {field("leg", "Pierna dominante", "Derecha")}
          {field("experience", "Años jugando", "6")}
          {field("favPlayer", "Jugador favorito", "Pedri")}
          {field("coachName", "Entrenador de club", "")}
        </div>
        <div className="mt-3">{field("seasonGoal", "Objetivo de temporada", "Ser titular")}</div>
        <div className="mt-3">{field("careerGoal", "Objetivo de carrera", "Llegar al fútbol profesional")}</div>
      </div>

      {/* Esta semana */}
      <div style={{ background: C.panel, border: `1px solid ${C.line}` }} className="rounded-2xl p-4">
        <span style={{ color: C.chalk }} className="text-sm font-bold uppercase">Esta semana</span>
        <div className="grid grid-cols-3 gap-3 mt-3">
          <div style={{ background: C.bg, border: `1px solid ${C.line}` }} className="rounded-xl p-2 text-center">
            <div style={{ color: C.gold }} className="text-lg font-black">{gami.streak}</div>
            <div style={{ color: C.chalkSoft }} className="text-[10px] uppercase">Racha (días)</div>
          </div>
          <div style={{ background: C.bg, border: `1px solid ${C.line}` }} className="rounded-xl p-2 text-center">
            <div style={{ color: C.gold }} className="text-lg font-black">{gami.sessionsDone}</div>
            <div style={{ color: C.chalkSoft }} className="text-[10px] uppercase">Sesiones totales</div>
          </div>
          <div style={{ background: C.bg, border: `1px solid ${C.line}` }} className="rounded-xl p-2 text-center">
            <div style={{ color: C.gold }} className="text-lg font-black">{level}</div>
            <div style={{ color: C.chalkSoft }} className="text-[10px] uppercase">Nivel actual</div>
          </div>
        </div>
      </div>

      {/* Plan de hoy */}
      <div style={{ background: C.panel, border: `1px solid ${C.line}` }} className="rounded-2xl p-4">
        <div className="flex justify-between items-center mb-2">
          <span style={{ color: C.chalk }} className="text-sm font-bold uppercase flex items-center gap-1"><CalendarIcon size={14} style={{ color: C.gold }} /> Plan de hoy · {today}</span>
          <button onClick={() => setActive("planner")} style={{ color: C.gold }} className="text-xs font-bold">Ver semana</button>
        </div>
        {todayPlan.length === 0 ? (
          <p style={{ color: C.chalkSoft }} className="text-xs">Nada planificado para hoy — añádelo en "Semana".</p>
        ) : (
          <div className="flex flex-col gap-2">
            {todayPlan.map((item) => (
              <button key={item.id} onClick={() => togglePlanItem(today, item.id)} className="flex items-center gap-3 text-left">
                <div style={{ background: item.done ? C.gold : "transparent", border: `2px solid ${item.done ? C.gold : C.line}` }} className="w-5 h-5 rounded-md flex items-center justify-center shrink-0">
                  {item.done && <Check size={12} style={{ color: C.bg }} strokeWidth={3} />}
                </div>
                <span style={{ color: item.done ? C.chalkSoft : C.chalk, textDecoration: item.done ? "line-through" : "none" }} className="text-sm">{item.text}</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* XP bar */}
      <div style={{ background: C.panel, border: `1px solid ${C.line}` }} className="rounded-2xl p-4">
        <div className="flex justify-between items-center mb-2">
          <span style={{ color: C.chalk }} className="text-sm font-bold flex items-center gap-1"><Sparkles size={14} style={{ color: C.gold }} /> Progreso de nivel</span>
          <span style={{ color: C.chalkSoft }} className="text-xs">{xpIntoLevel}/{xpForNext} XP</span>
        </div>
        <div style={{ background: C.line }} className="h-3 rounded-full overflow-hidden">
          <div style={{ background: C.gold, width: `${pct}%`, transition: "width 0.4s" }} className="h-full" />
        </div>
        <div className="flex gap-4 mt-3">
          <div className="flex items-center gap-1"><Flame size={14} style={{ color: C.gold }} /><span style={{ color: C.chalk }} className="text-sm font-bold">{gami.streak}</span><span style={{ color: C.chalkSoft }} className="text-xs">racha</span></div>
          <div className="flex items-center gap-1"><Trophy size={14} style={{ color: C.gold }} /><span style={{ color: C.chalk }} className="text-sm font-bold">{gami.sessionsDone}</span><span style={{ color: C.chalkSoft }} className="text-xs">sesiones</span></div>
        </div>
      </div>

      {/* Último entreno + última métrica */}
      <div className="grid grid-cols-1 gap-3">
        {lastEntry && (
          <div style={{ background: C.panel, border: `1px solid ${C.line}` }} className="rounded-2xl p-4">
            <div className="flex justify-between items-center mb-1">
              <span style={{ color: C.chalk }} className="text-sm font-bold uppercase">Último entreno</span>
              <button onClick={() => setActive("entrenador")} style={{ color: C.gold }} className="text-xs font-bold">Registrar hoy</button>
            </div>
            <span style={{ color: C.chalkSoft }} className="text-[10px] uppercase">{new Date(lastEntry.date).toLocaleDateString("es-ES", { day: "2-digit", month: "short" })}</span>
            <p style={{ color: C.chalk }} className="text-xs mt-1 line-clamp-2">{lastEntry.note}</p>
          </div>
        )}
        {lastStat && (
          <div style={{ background: C.panel, border: `1px solid ${C.line}` }} className="rounded-2xl p-4">
            <div className="flex justify-between items-center mb-2">
              <span style={{ color: C.chalk }} className="text-sm font-bold uppercase">Última métrica ({lastStat.date})</span>
              <button onClick={() => setActive("progreso")} style={{ color: C.gold }} className="text-xs font-bold">Ver progreso</button>
            </div>
            <div className="flex gap-3 flex-wrap">
              {lastStat.sleep && <span style={{ color: C.chalkSoft }} className="text-xs">😴 {lastStat.sleep}h</span>}
              {lastStat.energy && <span style={{ color: C.chalkSoft }} className="text-xs">⚡ {lastStat.energy}/10</span>}
              {lastStat.weight && <span style={{ color: C.chalkSoft }} className="text-xs">⚖️ {lastStat.weight}kg</span>}
            </div>
          </div>
        )}
      </div>

      {/* Badges */}
      <div style={{ background: C.panel, border: `1px solid ${C.line}` }} className="rounded-2xl p-4">
        <span style={{ color: C.chalk }} className="text-sm font-bold uppercase">Insignias</span>
        <div className="grid grid-cols-4 gap-3 mt-3">
          {BADGES.map((b) => {
            const unlocked = b.cond(gami);
            const Icon = b.icon;
            return (
              <div key={b.id} className="flex flex-col items-center gap-1">
                <div style={{ background: unlocked ? C.gold : C.panelSoft, border: `1px solid ${unlocked ? C.gold : C.line}`, opacity: unlocked ? 1 : 0.4 }} className="w-11 h-11 rounded-full flex items-center justify-center">
                  <Icon size={18} style={{ color: unlocked ? C.bg : C.chalkSoft }} />
                </div>
                <span style={{ color: C.chalkSoft, opacity: unlocked ? 1 : 0.5 }} className="text-[9px] text-center leading-tight">{b.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Notas recientes */}
      {notes.length > 0 && (
        <div style={{ background: C.panel, border: `1px solid ${C.line}` }} className="rounded-2xl p-4">
          <div className="flex justify-between items-center mb-2">
            <span style={{ color: C.chalk }} className="text-sm font-bold uppercase">Notas recientes</span>
            <button onClick={() => setActive("notas")} style={{ color: C.gold }} className="text-xs font-bold">Ver todas</button>
          </div>
          {notes.slice(0, 2).map((n) => (
            <p key={n.id} style={{ color: C.chalkSoft }} className="text-xs mb-1 line-clamp-1">• {n.text}</p>
          ))}
        </div>
      )}

      {/* Objetivo final */}
      <div style={{ background: C.panel, border: `1px solid ${C.line}` }} className="rounded-2xl p-4">
        <div className="flex justify-between items-center mb-2">
          <span style={{ color: C.chalk }} className="text-sm font-bold uppercase">Objetivo final</span>
          <span style={{ color: C.gold }} className="text-xs font-bold">{objDone}/{OBJECTIVES.length}</span>
        </div>
        <div className="flex flex-col gap-2">
          {OBJECTIVES.map((o) => {
            const checked = !!objectives[o.id];
            return (
              <button key={o.id} onClick={() => toggleObjective(o.id)} className="flex items-center gap-3 text-left">
                <div style={{ background: checked ? C.gold : "transparent", border: `2px solid ${checked ? C.gold : C.line}` }} className="w-5 h-5 rounded-md flex items-center justify-center shrink-0">
                  {checked && <Check size={13} style={{ color: C.bg }} strokeWidth={3} />}
                </div>
                <span style={{ color: checked ? C.chalkSoft : C.chalk, textDecoration: checked ? "line-through" : "none" }} className="text-sm">{o.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Copia de seguridad */}
      <div style={{ background: C.panel, border: `1px solid ${C.line}` }} className="rounded-2xl p-4">
        <span style={{ color: C.chalk }} className="text-sm font-bold uppercase">Copia de seguridad</span>
        <p style={{ color: C.chalkSoft }} className="text-xs mt-1">Todo lo de esta app vive solo en este dispositivo. Descarga una copia de vez en cuando por si cambias de móvil o se borra el navegador.</p>
        <div className="flex gap-2 mt-3">
          <button onClick={exportBackup} style={{ background: C.gold, color: C.bg }} className="flex-1 rounded-full py-2.5 text-xs font-bold uppercase flex items-center justify-center gap-1">
            <Save size={13} /> Descargar copia
          </button>
          <button onClick={() => backupFileRef.current?.click()} style={{ background: C.panelSoft, color: C.chalk, border: `1px solid ${C.line}` }} className="flex-1 rounded-full py-2.5 text-xs font-bold uppercase">
            Restaurar copia
          </button>
        </div>
        <input ref={backupFileRef} type="file" accept="application/json" className="hidden" onChange={handleImportFile} />
        {importStatus === "ok" && <p style={{ color: "#16A34A" }} className="text-xs mt-2 font-semibold">✓ Copia restaurada correctamente.</p>}
        {importStatus === "error" && <p style={{ color: C.danger }} className="text-xs mt-2 font-semibold">No se pudo leer ese archivo. ¿Seguro que es una copia exportada desde aquí?</p>}
      </div>
    </div>
  );
}

// ============ BIBLIOTECA TAB (caja de herramientas por división) ============
const TOOLBOX_DIVISIONS = [
  { key: "futbol", label: "Fútbol", icon: CircleDot },
  { key: "aprende", label: "Aprende de los mejores", icon: Star },
  { key: "gym", label: "Gym", icon: Dumbbell },
  { key: "mental", label: "Mental", icon: Brain },
  { key: "video", label: "Vídeo", icon: Video },
  { key: "recuperacion", label: "Recuperación", icon: HeartPulse },
];

const APRENDE_JUGADORES = [
  {
    nombre: "Pedri", club: "FC Barcelona", perfil: "Mediocentro de posesión y ruptura",
    movimientos: ["Recepción de espaldas con giro en un solo movimiento", "Cambio de ritmo tras control orientado", "Ocupación constante del medio espacio"],
    queAprender: "Su capacidad para recibir bajo presión de espaldas y girar limpio en el primer contacto, casi sin necesidad de un segundo toque.",
    ejercicios: ["Rutina maestra: Control completo", "Fut-int-entrelineas (juego entre líneas)", "Escaneo y perfil corporal"],
    situacionReal: "Cuando recibe entre líneas con un rival cerca, no controla 'a lo seguro': orienta el primer toque hacia el lado contrario de la presión y ya sale girado.",
  },
  {
    nombre: "Rodri", club: "Manchester City", perfil: "Pivote de control de ritmo",
    movimientos: ["Protección de balón de espaldas antes de decidir", "Cambio de orientación con pase largo preciso", "Posicionamiento constante como primera salida"],
    queAprender: "Cómo controla el ritmo del partido: cuando el equipo necesita calma, él la impone con la posición del cuerpo y el tipo de pase, no con velocidad.",
    ejercicios: ["Rutina maestra: Pase completo", "Fuerza en campo y decisión técnica", "Juego bajo presión"],
    situacionReal: "Cuando su equipo está bajo presión, en vez de acelerar, se perfila para proteger el balón y buscar el pase que rompe la presión sin arriesgar la posesión.",
  },
  {
    nombre: "Kevin De Bruyne", club: "Ex-Manchester City", perfil: "Creador y último pase",
    movimientos: ["Pase filtrado a la carrera de un compañero", "Cambio de orientación de largo alcance", "Visión de espacios antes de que existan"],
    queAprender: "Su nivel de escaneo constante: parece que siempre sabe dónde está cada compañero antes de recibir el balón.",
    ejercicios: ["Rutina maestra: Pase completo", "Escaneo y perfil corporal — nivel profesional", "Creación de ocasiones"],
    situacionReal: "Antes de que el balón le llegue, ya ha mirado 2-3 veces hacia dónde se mueven sus compañeros, así que el pase filtrado sale sin dudar.",
  },
  {
    nombre: "Luka Modrić", club: "Real Madrid", perfil: "Mediocentro de dominio de tiempos",
    movimientos: ["Cambio de ritmo dentro de la misma conducción", "Giro de protección bajo presión cercana", "Pausa deliberada antes de acelerar el juego"],
    queAprender: "Su manejo de los tiempos: sabe exactamente cuándo pausar el juego y cuándo acelerarlo, algo que no depende de la velocidad física sino de la lectura del partido.",
    ejercicios: ["Giros de mediocentro", "Regate completo (protección de balón)", "Velocidad mental"],
    situacionReal: "En vez de dar siempre el pase más rápido, a veces retiene el balón un segundo extra para que sus compañeros reorganicen la posición antes de decidir.",
  },
  {
    nombre: "Bernardo Silva", club: "Manchester City", perfil: "Polivalente técnico de espacios reducidos",
    movimientos: ["Recepción en espacio muy reducido con perfil abierto", "Cambios de dirección cortos y explosivos", "Combinación rápida de pared en poco espacio"],
    queAprender: "Su comodidad en espacios diminutos: no necesita metros libres para ser peligroso, resuelve con uno o dos toques donde otros perderían el balón.",
    ejercicios: ["Regate completo", "Dominio de balón — estilo Ronaldinho", "Combos rápidos (2-3 pasos)"],
    situacionReal: "Recibe entre 2-3 rivales muy juntos y en vez de intentar salir driblando, resuelve con un cambio de dirección corto y un pase de pared inmediato.",
  },
  {
    nombre: "Jude Bellingham", club: "Real Madrid", perfil: "Mediocentro de llegada y ruptura",
    movimientos: ["Llegada desde segunda línea al área", "Aceleración tras ganar la posición", "Definición tras conducción rápida"],
    queAprender: "Su timing para llegar al área desde atrás sin que se le pierda de vista — no siempre construye, también aparece para definir.",
    ejercicios: ["Sprint, aceleración y cambios de dirección", "Ruptura y definición", "Definición completo"],
    situacionReal: "Cuando el equipo ataca por banda, en vez de quedarse en el centro, cronometra su llegada al área para el segundo palo justo cuando el centro está por salir.",
  },
  {
    nombre: "Xavi Hernández", club: "Ex-FC Barcelona", perfil: "Cerebro del juego de posesión",
    movimientos: ["Pase a un toque constante", "Orientación corporal perfecta antes de cada recepción", "Ocupación de espacios entre líneas rivales"],
    queAprender: "La base de todo su juego era el escaneo previo: nunca recibía sin saber ya qué iba a hacer con el balón.",
    ejercicios: ["Rutina maestra: Pase completo", "Escaneo y perfil corporal", "Mediocentro total"],
    situacionReal: "Antes de que le llegue el balón ya ha decidido el próximo pase — por eso su juego parecía siempre 'a un toque' incluso sin serlo literalmente.",
  },
  {
    nombre: "Andrés Iniesta", club: "Ex-FC Barcelona", perfil: "Regate de espacio reducido y ruptura",
    movimientos: ["Cambio de ritmo dentro del regate", "Giro de protección (la 'croqueta')", "Aceleración corta tras superar la presión"],
    queAprender: "Su capacidad de generar espacio de la nada con un simple cambio de ritmo, sin necesidad de velocidad pura.",
    ejercicios: ["Regate completo — nivel profesional", "Dominio de balón", "Creatividad"],
    situacionReal: "Ante un rival encima, no acelera de golpe: cambia el ritmo dos veces seguidas (lento-lento-rápido) hasta que el defensor pierde el equilibrio.",
  },
  {
    nombre: "Sergio Busquets", club: "Ex-FC Barcelona", perfil: "Pivote de salida de balón",
    movimientos: ["Recepción semiabierta entre los centrales", "Giro con el cuerpo antes de que llegue la presión", "Primer pase de salida bajo presión"],
    queAprender: "Cómo se hacía sitio con movimientos mínimos de cuerpo, no de piernas — todo su juego era anticipación y perfil corporal.",
    ejercicios: ["Control completo — perfil corporal", "Pase bajo presión", "Presión (sesión completa)"],
    situacionReal: "Se posiciona ligeramente de perfil antes de que el compañero le pase, así el primer toque ya sale orientado hacia la salida más segura.",
  },
];

function AprendeTab() {
  const [open, setOpen] = useState(null);
  return (
    <div className="flex flex-col gap-3">
      <p style={{ color: C.chalkSoft }} className="text-xs px-1">
        Análisis y recomendaciones de estilo de juego — no son vídeos, son ideas y ejercicios inspirados en cómo juegan estos mediocentros de referencia.
      </p>
      {APRENDE_JUGADORES.map((j) => {
        const isOpen = open === j.nombre;
        return (
          <div key={j.nombre} style={{ background: C.panel, border: `1px solid ${C.line}` }} className="rounded-xl overflow-hidden">
            <button onClick={() => setOpen(isOpen ? null : j.nombre)} className="w-full flex justify-between items-center px-4 py-3 text-left">
              <div>
                <div style={{ color: C.chalk }} className="font-bold text-sm">{j.nombre}</div>
                <div style={{ color: C.chalkSoft }} className="text-xs">{j.club} · {j.perfil}</div>
              </div>
              <ChevronDown size={16} style={{ color: C.chalkSoft, transform: isOpen ? "rotate(180deg)" : "none" }} />
            </button>
            {isOpen && (
              <div className="px-4 pb-4 flex flex-col gap-3">
                <div>
                  <span style={{ color: C.gold }} className="text-[10px] uppercase font-bold">Movimientos clave</span>
                  <ul className="mt-1 flex flex-col gap-1">
                    {j.movimientos.map((m, i) => <li key={i} style={{ color: C.chalkSoft }} className="text-xs">• {m}</li>)}
                  </ul>
                </div>
                <div>
                  <span style={{ color: C.gold }} className="text-[10px] uppercase font-bold">Qué aprender de él</span>
                  <p style={{ color: C.chalk }} className="text-sm leading-relaxed mt-1">{j.queAprender}</p>
                </div>
                <div>
                  <span style={{ color: C.gold }} className="text-[10px] uppercase font-bold">Situación real donde se ve</span>
                  <p style={{ color: C.chalk }} className="text-sm leading-relaxed mt-1">{j.situacionReal}</p>
                </div>
                <div>
                  <span style={{ color: C.gold }} className="text-[10px] uppercase font-bold">Ejercicios para acercarte a esto</span>
                  <ul className="mt-1 flex flex-col gap-1">
                    {j.ejercicios.map((e, i) => <li key={i} style={{ color: C.chalkSoft }} className="text-xs">• {e}</li>)}
                  </ul>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function BibliotecaTab() {
  const [division, setDivision] = useState("futbol");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const source = TOOLBOX[division] || [];
    if (!query.trim()) return source;
    const q = query.toLowerCase();
    return source.map((c) => ({ ...c, drills: c.drills.filter((d) => d.toLowerCase().includes(q) || c.cat.toLowerCase().includes(q)) }))
      .filter((c) => c.drills.length > 0 || c.cat.toLowerCase().includes(q));
  }, [query, division]);

  return (
    <div className="h-full w-full overflow-y-auto px-4 pt-16 pb-24 flex flex-col gap-3">
      <div className="flex gap-2 flex-wrap">
        {TOOLBOX_DIVISIONS.map((d) => {
          const Icon = d.icon;
          const isActive = division === d.key;
          return (
            <button key={d.key} onClick={() => setDivision(d.key)}
              style={{ background: isActive ? C.gold : C.panel, color: isActive ? C.bg : C.chalkSoft, border: `1px solid ${isActive ? C.gold : C.line}` }}
              className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold uppercase">
              <Icon size={13} /> {d.label}
            </button>
          );
        })}
      </div>
      <div className="flex items-center gap-2">
        <Search size={16} style={{ color: C.chalkSoft }} />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar ejercicio o categoría..."
          style={{ background: C.panel, color: C.chalk, border: `1px solid ${C.line}` }} className="flex-1 rounded-full px-4 py-2 text-sm" />
      </div>
      {division === "aprende" ? (
        <AprendeTab />
      ) : (
        <>
          {filtered.map((c) => (
            <div key={c.cat} style={{ background: C.panel, border: `1px solid ${C.line}` }} className="rounded-xl p-4">
              <div className="flex justify-between items-center mb-2">
                <span style={{ color: C.chalk }} className="font-bold text-sm">{c.cat}</span>
                <span style={{ color: C.chalkSoft }} className="text-xs">{c.drills.length}</span>
              </div>
              <div className="flex flex-col gap-1.5">
                {c.drills.map((d, i) => <div key={i} style={{ color: C.chalkSoft }} className="text-xs">• {d}</div>)}
              </div>
            </div>
          ))}
          {filtered.length === 0 && <p style={{ color: C.chalkSoft }} className="text-xs">Sin resultados para "{query}" en esta división.</p>}
        </>
      )}
    </div>
  );
}

// ============ ENTRENADOR TAB (100% local, siempre funciona) ============
function EntrenadorTab({ clubEntries, saveClubEntry, statsLog, profile, gami, addStat }) {
  const [mode, setMode] = useState("checkin"); // checkin | partido | cantera | comparar
  const [rating, setRating] = useState(null);
  const [note, setNote] = useState("");
  const [duration, setDuration] = useState("");
  const [tags, setTags] = useState([]);
  const [sleepToday, setSleepToday] = useState("");
  const [energyBefore, setEnergyBefore] = useState("");
  const [energyToday, setEnergyToday] = useState("");
  const [estadoFisico, setEstadoFisico] = useState("");
  const [estadoMental, setEstadoMental] = useState("");
  const [queBien, setQueBien] = useState("");
  const [queMal, setQueMal] = useState("");
  const [rpe, setRpe] = useState("");
  const [focusTecnico, setFocusTecnico] = useState("");
  const [mejorarProxima, setMejorarProxima] = useState("");
  const [lastFeedback, setLastFeedback] = useState(null);
  const [matchForm, setMatchForm] = useState({ minutes: "", goals: "", assists: "", errors: "", aciertos: "" });
  const [canteraResult, setCanteraResult] = useState(null);

  const TAG_OPTIONS = ["Gym", "Fútbol", "Recuperación", "Mental", "Vídeo", "Hábitos"];
  const toggleTag = (t) => setTags((prev) => prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]);

  // Recuerda la última duración y categorías usadas, para no tener que ponerlo todo otra vez cada día
  useEffect(() => {
    (async () => {
      try {
        const res = await window.storage.get(K.lastLogDefaults);
        if (res && res.value) {
          const d = JSON.parse(res.value);
          if (d.duration) setDuration(d.duration);
          if (d.tags) setTags(d.tags);
        }
      } catch (e) {}
    })();
  }, []);

  const rememberDefaults = async (nextDuration, nextTags) => {
    try { await window.storage.set(K.lastLogDefaults, JSON.stringify({ duration: nextDuration, tags: nextTags })); } catch (e) {}
  };

  const submitCheckin = () => {
    if (!note.trim() || !rating) return;
    const feedback = localCoachFeedback({ rating, note, duration });
    const fullNote = `${duration ? `⏱ ${duration} min` : ""}${tags.length ? ` · ${tags.join(", ")}` : ""}${duration || tags.length ? " — " : ""}${note}${focusTecnico ? ` | Foco: ${focusTecnico}` : ""}${mejorarProxima ? ` | Mejorar: ${mejorarProxima}` : ""}`;
    const entry = {
      id: `entry-${Date.now()}`, date: new Date().toISOString(), note: fullNote, rating, feedback,
      duration: duration || null, tags, rpe: rpe || null, focusTecnico: focusTecnico || null, mejorarProxima: mejorarProxima || null,
      energyBefore: energyBefore || null, energyAfter: energyToday || null, estadoFisico: estadoFisico || null, estadoMental: estadoMental || null,
      queBien: queBien || null, queMal: queMal || null,
    };
    saveClubEntry(entry);
    rememberDefaults(duration, tags);
    if (addStat && (sleepToday || energyToday || rpe)) {
      addStat({ date: todayKey(), ...(sleepToday ? { sleep: sleepToday } : {}), ...(energyToday ? { energy: energyToday } : {}), ...(rpe ? { rpe } : {}) });
    }
    setLastFeedback(feedback);
    setNote(""); setRating(null); setSleepToday(""); setEnergyBefore(""); setEnergyToday(""); setRpe("");
    setEstadoFisico(""); setEstadoMental(""); setQueBien(""); setQueMal("");
    // duration y tags se quedan puestos a propósito, para no tener que repetirlos mañana
  };

  const submitMatch = () => {
    const feedback = localMatchFeedback(matchForm);
    saveClubEntry({
      id: `match-${Date.now()}`, date: new Date().toISOString(),
      note: `PARTIDO — Min: ${matchForm.minutes || 0}, Goles: ${matchForm.goals || 0}, Asist: ${matchForm.assists || 0}. Errores: ${matchForm.errors || "—"}. Aciertos: ${matchForm.aciertos || "—"}`,
      rating: "normal", feedback, isMatch: true, minutes: matchForm.minutes || null,
    });
    setLastFeedback(feedback);
    setMatchForm({ minutes: "", goals: "", assists: "", errors: "", aciertos: "" });
  };

  const runCantera = () => {
    setCanteraResult(localCanteraEvaluation({ gami, clubEntries, statsLog }));
  };

  const comparableEntries = [...clubEntries].reverse().filter((e) => e.rpe || e.duration);
  const compareChartData = comparableEntries.map((e) => ({
    date: new Date(e.date).toLocaleDateString("es-ES", { day: "2-digit", month: "short" }),
    rpe: e.rpe ? Number(e.rpe) : null,
    duration: e.duration ? Number(e.duration) : null,
  }));

  return (
    <div className="h-full w-full flex flex-col pt-16 pb-4 px-4 overflow-y-auto">
      <div className="flex gap-2 mb-3">
        {[{ k: "checkin", l: "Registrar hoy", i: MessageCircle }, { k: "partido", l: "Modo partido", i: CalendarIcon }, { k: "comparar", l: "Comparar", i: TrendingUp }, { k: "cantera", l: "Modo cantera", i: Shield }].map((t) => {
          const Icon = t.i;
          return (
            <button key={t.k} onClick={() => { setMode(t.k); setLastFeedback(null); }} style={{ background: mode === t.k ? C.gold : C.panel, color: mode === t.k ? C.bg : C.chalkSoft, border: `1px solid ${mode === t.k ? C.gold : C.line}` }} className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold">
              <Icon size={13} /> {t.l}
            </button>
          );
        })}
      </div>

      <p style={{ color: C.chalkSoft }} className="text-xs mb-3">
        Este entrenador funciona siempre, sin internet: analiza lo que escribes y tu historial guardado para darte feedback honesto, sin depender de ningún servidor externo.
      </p>

      {mode === "checkin" && (
        <div className="flex flex-col gap-3">
          <span style={{ color: C.chalk }} className="font-bold text-sm">Registra tu entreno de hoy</span>

          <label className="flex flex-col gap-1">
            <span style={{ color: C.chalkSoft }} className="text-[10px] uppercase">¿Cuánto tiempo entrenaste hoy? (minutos)</span>
            <input value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="ej. 90" inputMode="numeric"
              style={{ background: C.panel, color: C.chalk, border: `1px solid ${C.line}` }} className="rounded-lg px-3 py-2 text-sm" />
          </label>

          <div>
            <span style={{ color: C.chalkSoft }} className="text-[10px] uppercase">¿Qué entrenaste hoy?</span>
            <div className="flex gap-2 flex-wrap mt-1">
              {TAG_OPTIONS.map((t) => (
                <button key={t} onClick={() => toggleTag(t)} style={{ background: tags.includes(t) ? C.gold : C.panel, color: tags.includes(t) ? C.bg : C.chalkSoft, border: `1px solid ${tags.includes(t) ? C.gold : C.line}` }} className="px-3 py-1.5 rounded-full text-xs font-semibold">
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span style={{ color: C.chalkSoft }} className="text-[10px] uppercase">¿Qué tal te fue?</span>
            <div className="flex gap-2 flex-wrap mt-1">
              {RATINGS.map((r) => (
                <button key={r.v} onClick={() => setRating(r.v)} style={{ background: rating === r.v ? C.gold : C.panel, color: rating === r.v ? C.bg : C.chalkSoft, border: `1px solid ${rating === r.v ? C.gold : C.line}` }} className="px-3 py-2 rounded-full text-sm font-semibold">
                  {r.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span style={{ color: C.chalkSoft }} className="text-[10px] uppercase">Horas de sueño anoche</span>
              <input value={sleepToday} onChange={(e) => setSleepToday(e.target.value)} placeholder="ej. 9" inputMode="numeric"
                style={{ background: C.panel, color: C.chalk, border: `1px solid ${C.line}` }} className="rounded-lg px-3 py-2 text-sm" />
            </label>
            <label className="flex flex-col gap-1">
              <span style={{ color: C.chalkSoft }} className="text-[10px] uppercase">Energía antes de entrenar</span>
              <input value={energyBefore} onChange={(e) => setEnergyBefore(e.target.value)} placeholder="ej. 6" inputMode="numeric"
                style={{ background: C.panel, color: C.chalk, border: `1px solid ${C.line}` }} className="rounded-lg px-3 py-2 text-sm" />
            </label>
            <label className="flex flex-col gap-1">
              <span style={{ color: C.chalkSoft }} className="text-[10px] uppercase">Energía después de entrenar</span>
              <input value={energyToday} onChange={(e) => setEnergyToday(e.target.value)} placeholder="ej. 7" inputMode="numeric"
                style={{ background: C.panel, color: C.chalk, border: `1px solid ${C.line}` }} className="rounded-lg px-3 py-2 text-sm" />
            </label>
            <label className="flex flex-col gap-1">
              <span style={{ color: C.chalkSoft }} className="text-[10px] uppercase">Esfuerzo percibido (RPE 1-10)</span>
              <input value={rpe} onChange={(e) => setRpe(e.target.value)} placeholder="ej. 6" inputMode="numeric"
                style={{ background: C.panel, color: C.chalk, border: `1px solid ${C.line}` }} className="rounded-lg px-3 py-2 text-sm" />
            </label>
            <label className="flex flex-col gap-1">
              <span style={{ color: C.chalkSoft }} className="text-[10px] uppercase">Estado físico (1-10)</span>
              <input value={estadoFisico} onChange={(e) => setEstadoFisico(e.target.value)} placeholder="ej. 8" inputMode="numeric"
                style={{ background: C.panel, color: C.chalk, border: `1px solid ${C.line}` }} className="rounded-lg px-3 py-2 text-sm" />
            </label>
            <label className="flex flex-col gap-1">
              <span style={{ color: C.chalkSoft }} className="text-[10px] uppercase">Estado mental (1-10)</span>
              <input value={estadoMental} onChange={(e) => setEstadoMental(e.target.value)} placeholder="ej. 7" inputMode="numeric"
                style={{ background: C.panel, color: C.chalk, border: `1px solid ${C.line}` }} className="rounded-lg px-3 py-2 text-sm" />
            </label>
          </div>
          <p style={{ color: C.chalkSoft }} className="text-[10px]">Sueño, energía y RPE se guardan también en Progreso automáticamente.</p>

          <label className="flex flex-col gap-1">
            <span style={{ color: C.chalkSoft }} className="text-[10px] uppercase">¿Qué salió bien?</span>
            <input value={queBien} onChange={(e) => setQueBien(e.target.value)} placeholder="ej. El pase largo estuvo muy fino"
              style={{ background: C.panel, color: C.chalk, border: `1px solid ${C.line}` }} className="rounded-lg px-3 py-2 text-sm" />
          </label>
          <label className="flex flex-col gap-1">
            <span style={{ color: C.chalkSoft }} className="text-[10px] uppercase">¿Qué salió mal?</span>
            <input value={queMal} onChange={(e) => setQueMal(e.target.value)} placeholder="ej. Me costó girar bajo presión"
              style={{ background: C.panel, color: C.chalk, border: `1px solid ${C.line}` }} className="rounded-lg px-3 py-2 text-sm" />
          </label>

          <label className="flex flex-col gap-1">
            <span style={{ color: C.chalkSoft }} className="text-[10px] uppercase">¿Cuál fue el foco técnico/físico de hoy?</span>
            <input value={focusTecnico} onChange={(e) => setFocusTecnico(e.target.value)} placeholder="ej. Escaneo antes de recibir"
              style={{ background: C.panel, color: C.chalk, border: `1px solid ${C.line}` }} className="rounded-lg px-3 py-2 text-sm" />
          </label>

          <label className="flex flex-col gap-1">
            <span style={{ color: C.chalkSoft }} className="text-[10px] uppercase">¿Qué ejercicios en concreto, series/repeticiones, y cómo te sentiste?</span>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} placeholder='Ej: "Sentadilla goblet 4x6, se me hizo pesada la última serie. Sprint 10m x8, bien. Rondo de escaneo, me costó girar rápido bajo presión."' rows={4} style={{ background: C.panel, color: C.chalk, border: `1px solid ${C.line}` }} className="rounded-xl px-4 py-3 text-sm resize-none" />
          </label>

          <label className="flex flex-col gap-1">
            <span style={{ color: C.chalkSoft }} className="text-[10px] uppercase">¿Qué quieres mejorar la próxima vez?</span>
            <input value={mejorarProxima} onChange={(e) => setMejorarProxima(e.target.value)} placeholder="ej. Girar más rápido bajo presión"
              style={{ background: C.panel, color: C.chalk, border: `1px solid ${C.line}` }} className="rounded-lg px-3 py-2 text-sm" />
          </label>

          <button onClick={submitCheckin} disabled={!note.trim() || !rating} style={{ background: (!note.trim() || !rating) ? C.line : C.gold, color: C.bg }} className="rounded-full px-5 py-3 font-bold uppercase text-sm flex items-center justify-center gap-2">
            <Send size={16} /> Pedir feedback
          </button>
        </div>
      )}

      {mode === "partido" && (
        <div className="flex flex-col gap-3">
          <span style={{ color: C.chalk }} className="font-bold text-sm">Autoevaluación post-partido</span>
          {["minutes", "goals", "assists"].map((f) => (
            <input key={f} value={matchForm[f]} onChange={(e) => setMatchForm((p) => ({ ...p, [f]: e.target.value }))}
              placeholder={f === "minutes" ? "Minutos jugados" : f === "goals" ? "Goles" : "Asistencias"}
              style={{ background: C.panel, color: C.chalk, border: `1px solid ${C.line}` }} className="rounded-lg px-3 py-2 text-sm" />
          ))}
          <textarea value={matchForm.errors} onChange={(e) => setMatchForm((p) => ({ ...p, errors: e.target.value }))} placeholder="Errores que cometiste" rows={2} style={{ background: C.panel, color: C.chalk, border: `1px solid ${C.line}` }} className="rounded-lg px-3 py-2 text-sm resize-none" />
          <textarea value={matchForm.aciertos} onChange={(e) => setMatchForm((p) => ({ ...p, aciertos: e.target.value }))} placeholder="Aciertos que tuviste" rows={2} style={{ background: C.panel, color: C.chalk, border: `1px solid ${C.line}` }} className="rounded-lg px-3 py-2 text-sm resize-none" />
          <button onClick={submitMatch} style={{ background: C.gold, color: C.bg }} className="rounded-full py-3 font-bold uppercase text-sm flex items-center justify-center gap-2">
            <Send size={16} /> Enviar al entrenador
          </button>
        </div>
      )}

      {mode === "comparar" && (
        <div className="flex flex-col gap-3">
          <span style={{ color: C.chalk }} className="font-bold text-sm">Comparativa de tus últimas sesiones</span>
          {compareChartData.length < 2 ? (
            <p style={{ color: C.chalkSoft }} className="text-xs">Registra al menos 2 entradas con RPE o duración en "Registrar hoy" para ver la comparativa.</p>
          ) : (
            <>
              <div style={{ background: C.panel, border: `1px solid ${C.line}`, height: 200 }} className="rounded-xl p-3">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={compareChartData}>
                    <CartesianGrid stroke={C.line} strokeDasharray="3 3" />
                    <XAxis dataKey="date" stroke={C.chalkSoft} tick={{ fontSize: 10 }} />
                    <YAxis stroke={C.chalkSoft} tick={{ fontSize: 10 }} />
                    <Tooltip contentStyle={{ background: C.panelSoft, border: `1px solid ${C.line}`, fontSize: 12 }} />
                    <Line type="monotone" dataKey="rpe" name="Esfuerzo (RPE)" stroke={C.gold} strokeWidth={2} dot={{ r: 3 }} connectNulls />
                    <Line type="monotone" dataKey="duration" name="Duración (min)" stroke="#16A34A" strokeWidth={2} dot={{ r: 3 }} connectNulls />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-col gap-2">
                {comparableEntries.slice(-6).reverse().map((e) => (
                  <div key={e.id} style={{ background: C.panel, border: `1px solid ${C.line}` }} className="rounded-xl p-3 flex justify-between items-center">
                    <span style={{ color: C.chalkSoft }} className="text-xs">{new Date(e.date).toLocaleDateString("es-ES", { day: "2-digit", month: "short" })}</span>
                    <div className="flex gap-3 text-xs">
                      {e.duration && <span style={{ color: C.chalk }}>⏱ {e.duration}min</span>}
                      {e.rpe && <span style={{ color: C.chalk }}>💪 RPE {e.rpe}</span>}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {mode === "cantera" && (
        <div className="flex flex-col gap-3">
          <span style={{ color: C.chalk }} className="font-bold text-sm">El seleccionador te evalúa con lo que hay registrado</span>
          <button onClick={runCantera} style={{ background: C.gold, color: C.bg }} className="rounded-full py-3 font-bold uppercase text-sm flex items-center justify-center gap-2">
            <Shield size={16} /> Pedir evaluación
          </button>
          {canteraResult && (
            <div style={{ background: C.panel, border: `1px solid ${C.line}` }} className="rounded-xl p-4">
              <p style={{ color: C.chalkSoft }} className="text-sm whitespace-pre-line leading-relaxed">{canteraResult}</p>
            </div>
          )}
        </div>
      )}

      {lastFeedback && mode !== "cantera" && (
        <div style={{ background: C.panelSoft, border: `1px solid ${C.line}` }} className="rounded-xl p-4 mt-4">
          <span style={{ color: C.gold, letterSpacing: "0.1em" }} className="text-[10px] uppercase font-bold">Mini entrenador dice</span>
          <p style={{ color: C.chalkSoft }} className="text-sm leading-relaxed whitespace-pre-line mt-1">{lastFeedback}</p>
        </div>
      )}

      {clubEntries.length > 0 && (
        <div className="flex flex-col gap-2 mt-5">
          <span style={{ color: C.chalk }} className="font-bold text-sm uppercase">Historial reciente</span>
          {clubEntries.slice(0, 8).map((e) => (
            <div key={e.id} style={{ background: C.panel, border: `1px solid ${C.line}` }} className="rounded-xl p-3">
              <div className="flex justify-between items-center mb-1">
                <span style={{ color: C.chalkSoft }} className="text-xs">{new Date(e.date).toLocaleDateString("es-ES", { day: "2-digit", month: "short" })}</span>
                <span style={{ color: C.gold }} className="text-xs font-semibold">{RATINGS.find((r) => r.v === e.rating)?.label || e.rating}</span>
              </div>
              <p style={{ color: C.chalk }} className="text-xs">{e.note}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ============ PROGRESO TAB (stats + calendario) ============
const PROGRESO_GROUPS = {
  fisico: {
    label: "Físico", icon: Dumbbell,
    fields: [
      { k: "weight", l: "Peso (kg)" }, { k: "height", l: "Altura (cm)" },
      { k: "sleep", l: "Sueño (h)" }, { k: "hydration", l: "Vasos de agua" },
      { k: "soreness", l: "Molestias (1-10)" },
    ],
  },
  rendimiento: {
    label: "Rendimiento", icon: Trophy,
    fields: [
      { k: "sprint10", l: "Sprint 10m (s)" }, { k: "verticalJump", l: "Salto vertical (cm)" },
      { k: "passAccuracy", l: "% pases completados" }, { k: "recoveries", l: "Balones recuperados" },
      { k: "minutesPlayed", l: "Minutos jugados" }, { k: "goals", l: "Goles" }, { k: "assists", l: "Asistencias" },
      { k: "rpe", l: "Esfuerzo percibido (1-10)" },
    ],
  },
  bienestar: {
    label: "Bienestar", icon: Brain,
    fields: [
      { k: "energy", l: "Energía (1-10)" }, { k: "mood", l: "Estado de ánimo (1-10)" },
      { k: "confidence", l: "Confianza (1-10)" }, { k: "schoolStress", l: "Estrés colegio (1-10)" },
    ],
  },
};
const ALL_STAT_FIELDS = Object.values(PROGRESO_GROUPS).flatMap((g) => g.fields);

function ProgresoTab({ statsLog, addStat, clubEntries, gami }) {
  const [group, setGroup] = useState("fisico");
  const today = todayKey();
  const todayEntry = statsLog.find((s) => s.date === today) || {};
  const [form, setForm] = useState(todayEntry);
  const [metric, setMetric] = useState("sleep");

  useEffect(() => { setForm(statsLog.find((s) => s.date === today) || {}); }, [group]);

  const submit = () => {
    addStat({ date: today, ...form });
  };

  const fields = PROGRESO_GROUPS[group].fields;
  const chartData = statsLog
    .filter((s) => s[metric] !== undefined && s[metric] !== "")
    .map((s) => ({ date: s.date.slice(5), value: Number(s[metric]) }));

  const last7 = statsLog.slice(-7);
  const last30 = statsLog.slice(-30);
  const avgOf = (list, key) => {
    const vals = list.filter((s) => s[key] !== undefined && s[key] !== "").map((s) => Number(s[key]));
    if (vals.length === 0) return null;
    return (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1);
  };
  const avg = (key) => avgOf(last7, key);

  const bestOf = (key, mode) => {
    const vals = statsLog.filter((s) => s[key] !== undefined && s[key] !== "").map((s) => Number(s[key]));
    if (vals.length === 0) return null;
    return mode === "min" ? Math.min(...vals) : Math.max(...vals);
  };

  // ---- Estadísticas de entrenamiento (a partir de "Registrar hoy") ----
  const thisMonthKey = today.slice(0, 7);
  const entriesThisMonth = clubEntries.filter((e) => e.date.slice(0, 7) === thisMonthKey && e.duration);
  const hoursThisMonth = (entriesThisMonth.reduce((acc, e) => acc + (Number(e.duration) || 0), 0) / 60).toFixed(1);
  const sessionsThisMonth = clubEntries.filter((e) => e.date.slice(0, 7) === thisMonthKey).length;
  const avgIntensity = (() => {
    const vals = clubEntries.filter((e) => e.date.slice(0, 7) === thisMonthKey && e.rpe).map((e) => Number(e.rpe));
    return vals.length ? (vals.reduce((a, b) => a + b, 0) / vals.length).toFixed(1) : null;
  })();
  const timeByCategory = (() => {
    const acc = {};
    entriesThisMonth.forEach((e) => {
      (e.tags || []).forEach((t) => { acc[t] = (acc[t] || 0) + (Number(e.duration) || 0); });
    });
    return acc;
  })();
  const topCategory = Object.entries(timeByCategory).sort((a, b) => b[1] - a[1])[0];

  const PRS = [
    { k: "sprint10", l: "Sprint 10m", mode: "min", unit: "s" },
    { k: "verticalJump", l: "Salto vertical", mode: "max", unit: "cm" },
    { k: "passAccuracy", l: "% pases", mode: "max", unit: "%" },
    { k: "recoveries", l: "Balones recuperados", mode: "max", unit: "" },
  ];

  return (
    <div className="h-full w-full overflow-y-auto px-4 pt-16 pb-24 flex flex-col gap-4">
      {/* Estadísticas de entrenamiento */}
      <div style={{ background: C.panel, border: `1px solid ${C.line}` }} className="rounded-2xl p-4">
        <span style={{ color: C.chalk }} className="text-sm font-bold uppercase flex items-center gap-1"><TrendingUp size={14} style={{ color: C.gold }} /> Estadísticas de entrenamiento (este mes)</span>
        <div className="grid grid-cols-3 gap-2 mt-3">
          <div style={{ background: C.bg, border: `1px solid ${C.line}` }} className="rounded-xl p-2 text-center">
            <div style={{ color: C.gold }} className="text-lg font-black">{hoursThisMonth}</div>
            <div style={{ color: C.chalkSoft }} className="text-[9px] uppercase">Horas entrenadas</div>
          </div>
          <div style={{ background: C.bg, border: `1px solid ${C.line}` }} className="rounded-xl p-2 text-center">
            <div style={{ color: C.gold }} className="text-lg font-black">{sessionsThisMonth}</div>
            <div style={{ color: C.chalkSoft }} className="text-[9px] uppercase">Sesiones</div>
          </div>
          <div style={{ background: C.bg, border: `1px solid ${C.line}` }} className="rounded-xl p-2 text-center">
            <div style={{ color: C.gold }} className="text-lg font-black">{avgIntensity ?? "—"}</div>
            <div style={{ color: C.chalkSoft }} className="text-[9px] uppercase">Intensidad media</div>
          </div>
          <div style={{ background: C.bg, border: `1px solid ${C.line}` }} className="rounded-xl p-2 text-center">
            <div style={{ color: C.gold }} className="text-lg font-black">{gami?.streak ?? 0}</div>
            <div style={{ color: C.chalkSoft }} className="text-[9px] uppercase">Racha (días)</div>
          </div>
          <div style={{ background: C.bg, border: `1px solid ${C.line}` }} className="rounded-xl p-2 text-center col-span-2">
            <div style={{ color: C.gold }} className="text-sm font-black">{topCategory ? topCategory[0] : "—"}</div>
            <div style={{ color: C.chalkSoft }} className="text-[9px] uppercase">Categoría más entrenada</div>
          </div>
        </div>
        {Object.keys(timeByCategory).length > 0 && (
          <div className="mt-3 flex flex-col gap-1.5">
            <span style={{ color: C.chalkSoft }} className="text-[10px] uppercase font-bold">Tiempo por categoría este mes</span>
            {Object.entries(timeByCategory).sort((a, b) => b[1] - a[1]).map(([cat, mins]) => (
              <div key={cat} className="flex justify-between text-xs">
                <span style={{ color: C.chalk }}>{cat}</span>
                <span style={{ color: C.chalkSoft }}>{(mins / 60).toFixed(1)}h</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Comparación conmigo mismo */}
      <div style={{ background: C.panel, border: `1px solid ${C.line}` }} className="rounded-2xl p-4">
        <span style={{ color: C.chalk }} className="text-sm font-bold uppercase flex items-center gap-1"><TrendingUp size={14} style={{ color: C.gold }} /> Tú vs. tú mismo</span>
        <p style={{ color: C.chalkSoft }} className="text-[10px] mt-1">Comparado con el mes anterior, con tus datos reales — no con otros jugadores.</p>
        {(() => {
          const now = new Date();
          const prevMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
          const prevKey = prevMonth.toISOString().slice(0, 7);
          const entriesPrevMonth = clubEntries.filter((e) => e.date.slice(0, 7) === prevKey && e.duration);
          const hoursPrev = (entriesPrevMonth.reduce((acc, e) => acc + (Number(e.duration) || 0), 0) / 60).toFixed(1);
          const sessionsPrev = clubEntries.filter((e) => e.date.slice(0, 7) === prevKey).length;
          const statsPrevMonth = statsLog.filter((s) => s.date.slice(0, 7) === prevKey);
          const statsThisMonth = statsLog.filter((s) => s.date.slice(0, 7) === thisMonthKey);
          const compareMetric = (list, key, mode) => {
            const vals = list.filter((s) => s[key] !== undefined && s[key] !== "").map((s) => Number(s[key]));
            if (!vals.length) return null;
            return mode === "min" ? Math.min(...vals) : (mode === "avg" ? (vals.reduce((a, b) => a + b, 0) / vals.length) : Math.max(...vals));
          };
          const rows = [
            { label: "Horas entrenadas", prev: sessionsPrev ? hoursPrev : null, now: hoursThisMonth, unit: "h" },
            { label: "Sesiones registradas", prev: sessionsPrev || null, now: sessionsThisMonth, unit: "" },
            { label: "Mejor sprint 10m", prev: compareMetric(statsPrevMonth, "sprint10", "min"), now: compareMetric(statsThisMonth, "sprint10", "min"), unit: "s" },
            { label: "Mejor salto vertical", prev: compareMetric(statsPrevMonth, "verticalJump", "max"), now: compareMetric(statsThisMonth, "verticalJump", "max"), unit: "cm" },
          ];
          const anyData = rows.some((r) => r.prev !== null || r.now !== null);
          if (!anyData) return <p style={{ color: C.chalkSoft }} className="text-xs mt-3">Todavía no hay suficiente historial de 2 meses para comparar. Sigue registrando en "Registrar hoy" y Progreso.</p>;
          return (
            <div className="flex flex-col gap-2 mt-3">
              {rows.map((r) => (
                <div key={r.label} style={{ background: C.bg, border: `1px solid ${C.line}` }} className="rounded-xl p-3 flex justify-between items-center">
                  <span style={{ color: C.chalk }} className="text-sm">{r.label}</span>
                  <span style={{ color: C.chalkSoft }} className="text-sm">
                    {r.prev ?? "—"}{r.unit} → <span style={{ color: C.gold, fontWeight: "bold" }}>{r.now ?? "—"}{r.unit}</span>
                  </span>
                </div>
              ))}
            </div>
          );
        })()}
      </div>

      {/* Récords personales */}
      <div style={{ background: C.panel, border: `1px solid ${C.line}` }} className="rounded-2xl p-4">
        <span style={{ color: C.chalk }} className="text-sm font-bold uppercase flex items-center gap-1"><Trophy size={14} style={{ color: C.gold }} /> Récords personales</span>
        <div className="grid grid-cols-2 gap-3 mt-3">
          {PRS.map((p) => {
            const best = bestOf(p.k, p.mode);
            return (
              <div key={p.k} style={{ background: C.bg, border: `1px solid ${C.line}` }} className="rounded-xl p-3">
                <div style={{ color: C.gold }} className="text-lg font-black">{best !== null ? `${best}${p.unit}` : "—"}</div>
                <div style={{ color: C.chalkSoft }} className="text-[10px] uppercase">{p.l}</div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Resumen rápido últimos 7 días */}
      <div style={{ background: C.panel, border: `1px solid ${C.line}` }} className="rounded-2xl p-4">
        <span style={{ color: C.chalk }} className="text-sm font-bold uppercase">Media últimos 7 días</span>
        <div className="grid grid-cols-3 gap-3 mt-3">
          {[
            { k: "sleep", l: "Sueño (h)" }, { k: "energy", l: "Energía" }, { k: "rpe", l: "Esfuerzo" },
          ].map((f) => (
            <div key={f.k} style={{ background: C.bg, border: `1px solid ${C.line}` }} className="rounded-xl p-2 text-center">
              <div style={{ color: C.gold }} className="text-lg font-black">{avg(f.k) ?? "—"}</div>
              <div style={{ color: C.chalkSoft }} className="text-[10px] uppercase">{f.l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Resumen mensual */}
      <div style={{ background: C.panel, border: `1px solid ${C.line}` }} className="rounded-2xl p-4">
        <span style={{ color: C.chalk }} className="text-sm font-bold uppercase">Resumen últimos 30 días</span>
        <div className="grid grid-cols-4 gap-2 mt-3">
          {[
            { k: "sleep", l: "Sueño" }, { k: "energy", l: "Energía" }, { k: "weight", l: "Peso" }, { k: "sprint10", l: "Sprint10" },
          ].map((f) => (
            <div key={f.k} style={{ background: C.bg, border: `1px solid ${C.line}` }} className="rounded-xl p-2 text-center">
              <div style={{ color: C.chalk }} className="text-sm font-black">{avgOf(last30, f.k) ?? "—"}</div>
              <div style={{ color: C.chalkSoft }} className="text-[9px] uppercase">{f.l}</div>
            </div>
          ))}
        </div>
        <p style={{ color: C.chalkSoft }} className="text-[10px] mt-2">Basado en {last30.length} registros de los últimos 30 días.</p>
      </div>

      {/* Selector de grupo */}
      <div className="flex gap-2 overflow-x-auto">
        {Object.entries(PROGRESO_GROUPS).map(([key, g]) => {
          const Icon = g.icon;
          const isActive = group === key;
          return (
            <button key={key} onClick={() => setGroup(key)}
              style={{ background: isActive ? C.gold : C.panel, color: isActive ? C.bg : C.chalkSoft, border: `1px solid ${isActive ? C.gold : C.line}` }}
              className="flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold uppercase shrink-0">
              <Icon size={13} /> {g.label}
            </button>
          );
        })}
      </div>

      {/* Formulario del grupo activo */}
      <div style={{ background: C.panel, border: `1px solid ${C.line}` }} className="rounded-2xl p-4">
        <span style={{ color: C.chalk }} className="text-sm font-bold uppercase">Registrar hoy — {PROGRESO_GROUPS[group].label}</span>
        <div className="grid grid-cols-2 gap-3 mt-3">
          {fields.map((f) => (
            <label key={f.k} className="flex flex-col gap-1">
              <span style={{ color: C.chalkSoft }} className="text-[10px] uppercase">{f.l}</span>
              <input value={form[f.k] || ""} onChange={(e) => setForm((p) => ({ ...p, [f.k]: e.target.value }))} style={{ background: C.bg, color: C.chalk, border: `1px solid ${C.line}` }} className="rounded-lg px-3 py-2 text-sm" />
            </label>
          ))}
        </div>
        <button onClick={submit} style={{ background: C.gold, color: C.bg }} className="w-full mt-3 rounded-full py-2 font-bold uppercase text-sm">Guardar</button>
      </div>

      {/* Gráfica */}
      <div style={{ background: C.panel, border: `1px solid ${C.line}` }} className="rounded-2xl p-4">
        <div className="flex justify-between items-center mb-2">
          <span style={{ color: C.chalk }} className="text-sm font-bold uppercase flex items-center gap-1"><TrendingUp size={14} style={{ color: C.gold }} /> Evolución</span>
          <select value={metric} onChange={(e) => setMetric(e.target.value)} style={{ background: C.bg, color: C.chalk, border: `1px solid ${C.line}` }} className="rounded-lg px-2 py-1 text-xs">
            {ALL_STAT_FIELDS.map((f) => <option key={f.k} value={f.k}>{f.l}</option>)}
          </select>
        </div>
        {chartData.length > 1 ? (
          <div style={{ height: 180 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid stroke={C.line} strokeDasharray="3 3" />
                <XAxis dataKey="date" stroke={C.chalkSoft} tick={{ fontSize: 10 }} />
                <YAxis stroke={C.chalkSoft} tick={{ fontSize: 10 }} />
                <Tooltip contentStyle={{ background: C.panelSoft, border: `1px solid ${C.line}`, fontSize: 12 }} />
                <Line type="monotone" dataKey="value" stroke={C.gold} strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <p style={{ color: C.chalkSoft }} className="text-xs">Registra al menos 2 días para ver la gráfica.</p>
        )}
      </div>

      {/* Historial reciente */}
      {statsLog.length > 0 && (
        <div style={{ background: C.panel, border: `1px solid ${C.line}` }} className="rounded-2xl p-4">
          <span style={{ color: C.chalk }} className="text-sm font-bold uppercase">Historial reciente</span>
          <div className="flex flex-col gap-2 mt-2">
            {[...statsLog].reverse().slice(0, 10).map((s) => (
              <div key={s.date} style={{ borderBottom: `1px solid ${C.line}` }} className="flex justify-between text-xs pb-2">
                <span style={{ color: C.chalkSoft }}>{s.date}</span>
                <span style={{ color: C.chalk }}>
                  {[s.sleep && `😴${s.sleep}h`, s.energy && `⚡${s.energy}`, s.weight && `⚖️${s.weight}kg`].filter(Boolean).join("  ")}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ============ CLUB FEED (kept as swipeable, accessed from Entrenador via history — simplified inline list here) ============

// ============ MAIN APP ============
const TABS = [
  { key: "dashboard", label: "Hoy", icon: Home },
  { key: "rutinas", label: "Rutinas", icon: Dumbbell },
  { key: "entrenador", label: "Coach", icon: MessageCircle },
  { key: "planner", label: "Semana", icon: CalendarIcon },
  { key: "habitos", label: "Hábitos", icon: Sunrise },
  { key: "biblioteca", label: "Libro", icon: BookOpen },
  { key: "canteras", label: "Registros", icon: Shield },
  { key: "progreso", label: "Progreso", icon: User },
];

// ============ NOTAS TAB ============
function NotasTab({ notes, addNote, deleteNote, clubEntries }) {
  const [text, setText] = useState("");
  const [tab, setTab] = useState("mias"); // mias | historial

  const submit = () => {
    if (!text.trim()) return;
    addNote(text.trim());
    setText("");
  };

  return (
    <div className="h-full w-full overflow-y-auto px-4 pt-16 pb-24 flex flex-col gap-4">
      <div className="flex gap-2">
        {[{ k: "mias", l: "Mis notas" }, { k: "historial", l: "Historial de entrenos" }].map((t) => (
          <button key={t.k} onClick={() => setTab(t.k)}
            style={{ background: tab === t.k ? C.gold : C.panel, color: tab === t.k ? C.bg : C.chalkSoft, border: `1px solid ${tab === t.k ? C.gold : C.line}` }}
            className="px-3 py-1.5 rounded-full text-xs font-bold uppercase">
            {t.l}
          </button>
        ))}
      </div>

      {tab === "mias" && (
        <>
          <div style={{ background: C.panel, border: `1px solid ${C.line}` }} className="rounded-2xl p-4">
            <span style={{ color: C.chalk }} className="text-sm font-bold uppercase">Nueva nota</span>
            <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Cualquier cosa para recordar más adelante: una idea, algo que dijo el entrenador, un objetivo, un recordatorio..."
              rows={4} style={{ background: C.bg, color: C.chalk, border: `1px solid ${C.line}` }} className="w-full rounded-xl px-3 py-2 text-sm resize-none mt-2" />
            <button onClick={submit} disabled={!text.trim()} style={{ background: !text.trim() ? C.line : C.gold, color: C.bg }} className="w-full mt-2 rounded-full py-2 font-bold uppercase text-sm">Guardar nota</button>
          </div>

          <div className="flex flex-col gap-2">
            {notes.length === 0 && <p style={{ color: C.chalkSoft }} className="text-xs">Aún no hay notas guardadas.</p>}
            {notes.map((n) => (
              <div key={n.id} style={{ background: C.panel, border: `1px solid ${C.line}` }} className="rounded-xl p-3 flex flex-col gap-1">
                <div className="flex justify-between items-start gap-2">
                  <span style={{ color: C.chalkSoft }} className="text-[10px] uppercase">{new Date(n.date).toLocaleDateString("es-ES", { day: "2-digit", month: "short", year: "numeric" })}</span>
                  <button onClick={() => deleteNote(n.id)} style={{ color: C.danger }} className="shrink-0"><Trash2 size={14} /></button>
                </div>
                <p style={{ color: C.chalk }} className="text-sm whitespace-pre-line">{n.text}</p>
              </div>
            ))}
          </div>
        </>
      )}

      {tab === "historial" && (
        <div className="flex flex-col gap-2">
          {clubEntries.length === 0 && <p style={{ color: C.chalkSoft }} className="text-xs">Aún no hay entrenos registrados en "Registrar hoy".</p>}
          {clubEntries.map((e) => (
            <div key={e.id} style={{ background: C.panel, border: `1px solid ${C.line}` }} className="rounded-xl p-3">
              <span style={{ color: C.chalkSoft }} className="text-[10px] uppercase">{new Date(e.date).toLocaleDateString("es-ES", { day: "2-digit", month: "short" })}</span>
              <p style={{ color: C.chalk }} className="text-sm mt-1">{e.note}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ============ HÁBITOS TAB (apartado propio, no dentro de Rutinas) ============
const HABITOS_ACCENT = "#D97706";

function HabitosTab({ checks, onToggle, onRate, customSessions, onSaveCustomItems, extraHabits, onAddHabit, onDeleteHabit }) {
  const today = todayKey();
  const [showNew, setShowNew] = useState(false);
  const allHabits = [...HABITOS, ...extraHabits];
  const doneAll = allHabits.reduce((acc, h) => {
    const items = customSessions[h.id] || h.items;
    return acc + items.filter((_, i) => checks[`${h.id}:${i}:${today}`]).length;
  }, 0);
  const totalAll = allHabits.reduce((acc, h) => acc + (customSessions[h.id] || h.items).length, 0);
  const pct = totalAll > 0 ? Math.round((doneAll / totalAll) * 100) : 0;

  return (
    <div className="h-full w-full overflow-y-auto pt-16 px-4 pb-24 flex flex-col gap-4">
      <div style={{ background: `${HABITOS_ACCENT}12`, border: `1px solid ${HABITOS_ACCENT}40` }} className="rounded-2xl p-4 flex items-center gap-3">
        <div style={{ background: `${HABITOS_ACCENT}22`, color: HABITOS_ACCENT }} className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0">
          <Sunrise size={22} />
        </div>
        <div>
          <div style={{ color: C.chalk }} className="text-lg font-black uppercase">Hábitos</div>
          <div style={{ color: C.chalkSoft }} className="text-xs">Lo que construye al futbolista fuera del campo · {doneAll}/{totalAll} hoy ({pct}%)</div>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {allHabits.map((h) => (
          <SessionCard
            key={h.id}
            session={h}
            checks={checks}
            onToggle={onToggle}
            onRate={onRate}
            customItems={customSessions[h.id] || null}
            onSaveCustomItems={onSaveCustomItems}
            onDeleteSession={onDeleteHabit}
            isCustom={h.id.startsWith("custom-hab-")}
            accent={HABITOS_ACCENT}
          />
        ))}

        {showNew ? (
          <NewSessionForm
            onCreate={(s) => { onAddHabit({ ...s, id: `custom-hab-${Date.now()}` }); setShowNew(false); }}
            onCancel={() => setShowNew(false)}
          />
        ) : (
          <button onClick={() => setShowNew(true)} style={{ color: HABITOS_ACCENT, border: `1px dashed ${HABITOS_ACCENT}` }} className="rounded-2xl py-4 text-sm font-bold uppercase flex items-center justify-center gap-2">
            <Plus size={16} /> Nuevo hábito
          </button>
        )}
      </div>
    </div>
  );
}

// ============ PLANNER TAB (planificador semanal / diario) ============
const WEEKDAYS = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
function currentWeekday() {
  const idx = new Date().getDay(); // 0=domingo
  return WEEKDAYS[(idx + 6) % 7];
}

function PlannerTab({ plan, addPlanItem, togglePlanItem, deletePlanItem }) {
  const [day, setDay] = useState(currentWeekday());
  const [text, setText] = useState("");
  const today = currentWeekday();

  const submit = () => {
    if (!text.trim()) return;
    addPlanItem(day, text.trim());
    setText("");
  };

  return (
    <div className="h-full w-full overflow-y-auto pt-16 px-4 pb-24 flex flex-col gap-5">
      <div>
        <h1 style={{ color: C.chalk }} className="text-2xl font-black uppercase">Semana</h1>
        <p style={{ color: C.chalkSoft }} className="text-sm mt-1">Planifica qué vas a hacer cada día — tuyo, no depende de ninguna rutina fija.</p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {WEEKDAYS.map((d) => {
          const isActive = day === d;
          const isToday = d === today;
          const dItems = plan[d] || [];
          const doneCount = dItems.filter((i) => i.done).length;
          return (
            <button key={d} onClick={() => setDay(d)}
              style={{ background: isActive ? C.gold : C.panel, color: isActive ? C.bg : C.chalkSoft, border: `2px solid ${isActive ? C.gold : (isToday ? C.gold : C.line)}` }}
              className="flex flex-col items-center px-4 py-3 rounded-2xl text-sm font-bold shrink-0 min-w-[76px]">
              <span>{d.slice(0, 3)}</span>
              {dItems.length > 0 && <span style={{ opacity: 0.85 }} className="text-xs font-normal mt-1">{doneCount}/{dItems.length}</span>}
              {isToday && <span style={{ color: isActive ? C.bg : C.gold }} className="text-[9px] font-black mt-1">HOY</span>}
            </button>
          );
        })}
      </div>

      <div style={{ background: C.panel, border: `1px solid ${C.line}` }} className="rounded-2xl p-5">
        <span style={{ color: C.chalk }} className="text-base font-bold uppercase">Añadir a {day}</span>
        <div className="flex gap-2 mt-3">
          <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === "Enter" && submit()}
            placeholder="Ej: Gym - Tren inferior, Fútbol - Escaneo, repasar deberes..."
            style={{ background: C.bg, color: C.chalk, border: `1px solid ${C.line}` }} className="flex-1 rounded-xl px-4 py-3 text-base" />
          <button onClick={submit} style={{ background: C.gold, color: C.bg }} className="w-12 h-12 rounded-full flex items-center justify-center shrink-0">
            <Plus size={22} />
          </button>
        </div>
      </div>

      <div>
        <h2 style={{ color: C.chalk }} className="text-lg font-black uppercase mb-3">Tu semana completa</h2>
        <div className="flex flex-col gap-4">
          {WEEKDAYS.map((d) => {
            const dItems = plan[d] || [];
            const isToday = d === today;
            const doneCount = dItems.filter((i) => i.done).length;
            return (
              <div key={d} style={{ background: C.panel, border: `1px solid ${isToday ? C.gold : C.line}`, borderWidth: isToday ? 2 : 1 }} className="rounded-2xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span style={{ color: C.chalk }} className="text-lg font-black uppercase">{d}</span>
                    {isToday && <span style={{ background: C.goldSoft, color: C.gold }} className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full">Hoy</span>}
                  </div>
                  {dItems.length > 0 && <span style={{ color: C.chalkSoft }} className="text-sm font-semibold">{doneCount}/{dItems.length}</span>}
                </div>
                {dItems.length === 0 ? (
                  <p style={{ color: C.chalkSoft }} className="text-sm">Nada planificado todavía.</p>
                ) : (
                  <div className="flex flex-col gap-2.5">
                    {dItems.map((item) => (
                      <div key={item.id} style={{ background: C.bg, border: `1px solid ${C.line}` }} className="rounded-xl px-4 py-3 flex items-center gap-3">
                        <button onClick={() => togglePlanItem(d, item.id)} style={{ background: item.done ? C.gold : "transparent", border: `2px solid ${item.done ? C.gold : C.line}` }} className="w-6 h-6 rounded-md flex items-center justify-center shrink-0">
                          {item.done && <Check size={14} style={{ color: C.bg }} strokeWidth={3} />}
                        </button>
                        <span style={{ color: item.done ? C.chalkSoft : C.chalk, textDecoration: item.done ? "line-through" : "none" }} className="text-base flex-1">{item.text}</span>
                        <button onClick={() => deletePlanItem(d, item.id)} style={{ color: C.danger }} className="shrink-0"><Trash2 size={16} /></button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ============ CANTERAS ============
const CANTERAS_NOTA = "Las pruebas de acceso cambian cada temporada (fechas, edades, residencia exigida) y casi siempre son gratuitas. Verifica siempre en la web oficial del club — desconfía de cualquier 'prueba internacional' o campus que pida pago para 'garantizar' una prueba: los clubes de primer nivel no cobran por sus pruebas de acceso oficiales.";

const CANTERA_MISIONES = [
  { id: "m1", text: "Ser una pieza importante en tu equipo actual (titular o cerca de serlo)" },
  { id: "m2", text: "Completar al menos 3 meses seguidos usando la app sin cortar la racha" },
  { id: "m3", text: "Grabar y analizar en vídeo al menos 3 partidos completos" },
  { id: "m4", text: "Registrar mejoras medibles en Progreso (sprint, salto...) durante al menos 2 meses" },
  { id: "m5", text: "Preparar un vídeo resumen (highlights) de la temporada" },
  { id: "m6", text: "Revisar la ventana de inscripción del club y anotarla en tu calendario" },
];

const CANTERAS = [
  {
    id: "cantera-atm",
    club: "Club Atlético de Madrid", nombreCantera: "La Academia", ciudad: "Madrid (Ciudad Deportiva Wanda)",
    comoEntrar: "Formulario de inscripción en la web oficial. Solo para residentes en Comunidad de Madrid, Toledo o Guadalajara.",
    cuando: "La inscripción suele abrir en primavera y cerrar a finales de abril (la última vez verificada, el plazo terminaba el 29 de abril), con las pruebas presenciales en mayo. También es un ciclo anual para la temporada siguiente.",
    link: "https://www.atleticodemadrid.com/inscripcion_prueba_forms/",
    verificado: true,
    notaPersonal: "Tienes prueba disponible a través de tu contacto, sin fecha límite conocida por ahora, y una vacante parece muy probable. Aun así el plan es hacerla el año que viene, después de destacar con el Rayo — así llegas con nivel real detrás, no solo con la puerta abierta.",
  },
];

function CopyableLink({ url }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {}
  };
  return (
    <div className="flex flex-col gap-2">
      <div style={{ background: C.bg, border: `1px solid ${C.line}` }} className="rounded-lg px-3 py-2">
        <span style={{ color: C.gold }} className="text-xs break-all">{url}</span>
      </div>
      <div className="flex gap-2">
        <button onClick={copy} style={{ background: C.gold, color: C.bg }} className="flex-1 rounded-full py-2 text-xs font-bold uppercase">
          {copied ? "✓ Copiado" : "Copiar enlace"}
        </button>
        <a href={url} target="_blank" rel="noopener noreferrer" style={{ background: C.panelSoft, color: C.chalkSoft, border: `1px solid ${C.line}` }} className="flex-1 rounded-full py-2 text-xs font-bold uppercase text-center">
          Intentar abrir
        </a>
      </div>
      <p style={{ color: C.chalkSoft }} className="text-[10px]">Si "Intentar abrir" no hace nada (pasa a veces dentro de la app), usa "Copiar enlace" y pégalo en Safari/Chrome.</p>
    </div>
  );
}

function CanterasTab({ canteraChecks, onToggleMission, targetDate, setTargetDate, matches, addMatch, deleteMatch, clubEntries }) {
  const [showMatchForm, setShowMatchForm] = useState(false);
  const [form, setForm] = useState({ rival: "", resultado: "", minutos: "", goles: "", asistencias: "", valoracion: "", notas: "" });

  const daysUntil = targetDate ? Math.ceil((new Date(targetDate) - new Date()) / (1000 * 60 * 60 * 24)) : null;

  const totals = matches.reduce((acc, m) => ({
    partidos: acc.partidos + 1,
    goles: acc.goles + (Number(m.goles) || 0),
    asistencias: acc.asistencias + (Number(m.asistencias) || 0),
    minutos: acc.minutos + (Number(m.minutos) || 0),
  }), { partidos: 0, goles: 0, asistencias: 0, minutos: 0 });

  const submitMatch = () => {
    if (!form.rival.trim()) return;
    addMatch({ id: `match-rayo-${Date.now()}`, date: new Date().toISOString(), ...form });
    setForm({ rival: "", resultado: "", minutos: "", goles: "", asistencias: "", valoracion: "", notas: "" });
    setShowMatchForm(false);
  };

  return (
    <div className="h-full w-full overflow-y-auto pt-16 px-4 pb-24 flex flex-col gap-4">
      <div>
        <h1 style={{ color: C.chalk }} className="text-xl font-black uppercase">Canteras y Registros</h1>
        <p style={{ color: C.chalkSoft }} className="text-xs mt-1">Tu camino hacia el Atleti, tus partidos con el Rayo, y el registro de tus entrenos — todo en un mismo sitio.</p>
      </div>

      <div style={{ background: C.goldSoft, border: `1px solid ${C.gold}` }} className="rounded-2xl p-4">
        <div className="flex gap-2 items-start">
          <AlertTriangle size={16} style={{ color: C.gold }} className="mt-0.5 shrink-0" />
          <p style={{ color: C.chalk }} className="text-xs leading-relaxed">{CANTERAS_NOTA}</p>
        </div>
      </div>

      {/* Objetivo y cuenta atrás */}
      <div style={{ background: C.panel, border: `1px solid ${C.line}` }} className="rounded-2xl p-4">
        <span style={{ color: C.gold }} className="text-[10px] uppercase font-bold">Objetivo: temporada que viene</span>
        <p style={{ color: C.chalkSoft }} className="text-xs mt-1 mb-2">Fecha estimada de tu prueba con el Atléti (puedes cambiarla cuando la sepas de verdad).</p>
        <input type="date" value={targetDate || ""} onChange={(e) => setTargetDate(e.target.value)}
          style={{ background: C.bg, color: C.chalk, border: `1px solid ${C.line}` }} className="rounded-lg px-3 py-2 text-sm w-full" />
        {daysUntil !== null && (
          <div className="mt-3 text-center">
            <span style={{ color: C.gold }} className="text-3xl font-black">{daysUntil > 0 ? daysUntil : 0}</span>
            <div style={{ color: C.chalkSoft }} className="text-xs uppercase">días para la fecha estimada</div>
          </div>
        )}
      </div>

      {/* Seguimiento de partidos del Rayo */}
      <div style={{ background: C.panel, border: `1px solid ${C.line}` }} className="rounded-2xl p-4 flex flex-col gap-3">
        <span style={{ color: C.gold }} className="text-[10px] uppercase font-bold">Temporada con el Rayo</span>
        <div className="grid grid-cols-4 gap-2">
          <div style={{ background: C.bg, border: `1px solid ${C.line}` }} className="rounded-xl p-2 text-center">
            <div style={{ color: C.chalk }} className="text-lg font-black">{totals.partidos}</div>
            <div style={{ color: C.chalkSoft }} className="text-[9px] uppercase">Partidos</div>
          </div>
          <div style={{ background: C.bg, border: `1px solid ${C.line}` }} className="rounded-xl p-2 text-center">
            <div style={{ color: C.chalk }} className="text-lg font-black">{totals.goles}</div>
            <div style={{ color: C.chalkSoft }} className="text-[9px] uppercase">Goles</div>
          </div>
          <div style={{ background: C.bg, border: `1px solid ${C.line}` }} className="rounded-xl p-2 text-center">
            <div style={{ color: C.chalk }} className="text-lg font-black">{totals.asistencias}</div>
            <div style={{ color: C.chalkSoft }} className="text-[9px] uppercase">Asist.</div>
          </div>
          <div style={{ background: C.bg, border: `1px solid ${C.line}` }} className="rounded-xl p-2 text-center">
            <div style={{ color: C.chalk }} className="text-lg font-black">{totals.minutos}</div>
            <div style={{ color: C.chalkSoft }} className="text-[9px] uppercase">Minutos</div>
          </div>
        </div>

        {showMatchForm ? (
          <div className="flex flex-col gap-2">
            <input value={form.rival} onChange={(e) => setForm((p) => ({ ...p, rival: e.target.value }))} placeholder="Rival" style={{ background: C.bg, color: C.chalk, border: `1px solid ${C.line}` }} className="rounded-lg px-3 py-2 text-sm" />
            <div className="grid grid-cols-2 gap-2">
              <input value={form.resultado} onChange={(e) => setForm((p) => ({ ...p, resultado: e.target.value }))} placeholder="Resultado (ej. 3-1)" style={{ background: C.bg, color: C.chalk, border: `1px solid ${C.line}` }} className="rounded-lg px-3 py-2 text-sm" />
              <input value={form.minutos} onChange={(e) => setForm((p) => ({ ...p, minutos: e.target.value }))} placeholder="Minutos jugados" style={{ background: C.bg, color: C.chalk, border: `1px solid ${C.line}` }} className="rounded-lg px-3 py-2 text-sm" />
              <input value={form.goles} onChange={(e) => setForm((p) => ({ ...p, goles: e.target.value }))} placeholder="Goles" style={{ background: C.bg, color: C.chalk, border: `1px solid ${C.line}` }} className="rounded-lg px-3 py-2 text-sm" />
              <input value={form.asistencias} onChange={(e) => setForm((p) => ({ ...p, asistencias: e.target.value }))} placeholder="Asistencias" style={{ background: C.bg, color: C.chalk, border: `1px solid ${C.line}` }} className="rounded-lg px-3 py-2 text-sm" />
            </div>
            <input value={form.valoracion} onChange={(e) => setForm((p) => ({ ...p, valoracion: e.target.value }))} placeholder="Tu valoración (1-10)" style={{ background: C.bg, color: C.chalk, border: `1px solid ${C.line}` }} className="rounded-lg px-3 py-2 text-sm" />
            <textarea value={form.notas} onChange={(e) => setForm((p) => ({ ...p, notas: e.target.value }))} placeholder="Notas del partido..." rows={2} style={{ background: C.bg, color: C.chalk, border: `1px solid ${C.line}` }} className="rounded-lg px-3 py-2 text-sm resize-none" />
            <div className="flex gap-2">
              <button onClick={submitMatch} disabled={!form.rival.trim()} style={{ background: !form.rival.trim() ? C.line : C.gold, color: C.bg }} className="flex-1 rounded-full py-2 text-xs font-bold uppercase">Guardar partido</button>
              <button onClick={() => setShowMatchForm(false)} style={{ background: C.panelSoft, color: C.chalkSoft, border: `1px solid ${C.line}` }} className="rounded-full px-4 py-2 text-xs font-bold uppercase">Cancelar</button>
            </div>
          </div>
        ) : (
          <button onClick={() => setShowMatchForm(true)} style={{ color: C.gold, border: `1px dashed ${C.gold}` }} className="rounded-xl py-2.5 text-xs font-bold uppercase flex items-center justify-center gap-1">
            <Plus size={14} /> Añadir partido
          </button>
        )}

        <div className="flex flex-col gap-2">
          {[...matches].reverse().map((m) => (
            <div key={m.id} style={{ background: C.bg, border: `1px solid ${C.line}` }} className="rounded-xl p-3 flex justify-between items-start gap-2">
              <div>
                <div style={{ color: C.chalk }} className="text-sm font-semibold">vs. {m.rival} {m.resultado && `· ${m.resultado}`}</div>
                <div style={{ color: C.chalkSoft }} className="text-xs">{m.minutos || 0}' · {m.goles || 0} goles · {m.asistencias || 0} asist. {m.valoracion && `· ${m.valoracion}/10`}</div>
                {m.notas && <p style={{ color: C.chalkSoft }} className="text-xs mt-1">{m.notas}</p>}
              </div>
              <button onClick={() => deleteMatch(m.id)} style={{ color: C.danger }} className="shrink-0"><Trash2 size={14} /></button>
            </div>
          ))}
        </div>
      </div>

      {/* Registro de entrenos */}
      <div style={{ background: C.panel, border: `1px solid ${C.line}` }} className="rounded-2xl p-4 flex flex-col gap-3">
        <div>
          <span style={{ color: C.gold }} className="text-[10px] uppercase font-bold">Registro de entrenos</span>
          <p style={{ color: C.chalkSoft }} className="text-xs mt-1">Esto se rellena automáticamente cada vez que usas "Registrar hoy" en Entrenador — aquí lo ves todo junto y detallado.</p>
        </div>
        {clubEntries.length === 0 ? (
          <p style={{ color: C.chalkSoft }} className="text-xs">Aún no hay entrenos registrados. Ve a Entrenador → Registrar hoy.</p>
        ) : (
          <div className="flex flex-col gap-2 max-h-96 overflow-y-auto">
            {[...clubEntries].reverse().slice(0, 20).map((e) => (
              <div key={e.id} style={{ background: C.bg, border: `1px solid ${C.line}` }} className="rounded-xl p-3">
                <div className="flex justify-between items-center mb-1">
                  <span style={{ color: C.chalkSoft }} className="text-[10px] uppercase">{new Date(e.date).toLocaleDateString("es-ES", { day: "2-digit", month: "short" })}</span>
                  <div className="flex gap-2 text-[10px]">
                    {e.duration && <span style={{ color: C.gold }}>⏱ {e.duration}min</span>}
                    {e.rpe && <span style={{ color: C.gold }}>💪 RPE {e.rpe}</span>}
                  </div>
                </div>
                {e.tags && e.tags.length > 0 && (
                  <div className="flex gap-1 flex-wrap mb-1">
                    {e.tags.map((t) => <span key={t} style={{ background: C.panelSoft, color: C.chalkSoft }} className="text-[9px] px-2 py-0.5 rounded-full">{t}</span>)}
                  </div>
                )}
                <p style={{ color: C.chalk }} className="text-xs">{e.note}</p>
                {(e.queBien || e.queMal) && (
                  <div className="mt-1 flex flex-col gap-0.5">
                    {e.queBien && <span style={{ color: "#16A34A" }} className="text-[10px]">✓ {e.queBien}</span>}
                    {e.queMal && <span style={{ color: C.danger }} className="text-[10px]">✗ {e.queMal}</span>}
                  </div>
                )}
                {(e.estadoFisico || e.estadoMental) && (
                  <div className="flex gap-3 mt-1">
                    {e.estadoFisico && <span style={{ color: C.chalkSoft }} className="text-[10px]">Físico: {e.estadoFisico}/10</span>}
                    {e.estadoMental && <span style={{ color: C.chalkSoft }} className="text-[10px]">Mental: {e.estadoMental}/10</span>}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {CANTERAS.map((c) => {
        const done = CANTERA_MISIONES.filter((m) => canteraChecks[`${c.id}:${m.id}`]).length;
        const total = CANTERA_MISIONES.length;
        const pct = Math.round((done / total) * 100);
        return (
          <div key={c.id} style={{ background: C.panel, border: `1px solid ${C.line}` }} className="rounded-2xl p-4 flex flex-col gap-3">
            <div>
              <div style={{ color: C.chalk }} className="text-sm font-bold">{c.club}</div>
              <div style={{ color: C.chalkSoft }} className="text-xs">{c.nombreCantera} · {c.ciudad}</div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <span style={{ color: C.gold }} className="text-[10px] uppercase font-bold">Tu progreso</span>
                <span style={{ color: C.gold }} className="text-xs font-bold">{done}/{total}</span>
              </div>
              <div style={{ background: C.line }} className="h-2 rounded-full overflow-hidden">
                <div style={{ background: C.gold, width: `${pct}%`, transition: "width 0.4s" }} className="h-full" />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <span style={{ color: C.gold }} className="text-[10px] uppercase font-bold">Misiones hacia estar preparado</span>
              {CANTERA_MISIONES.map((m) => {
                const key = `${c.id}:${m.id}`;
                const checked = !!canteraChecks[key];
                return (
                  <button key={m.id} onClick={() => onToggleMission(c.id, m.id)} className="flex items-center gap-3 text-left">
                    <div style={{ background: checked ? C.gold : "transparent", border: `2px solid ${checked ? C.gold : C.line}` }} className="w-5 h-5 rounded-md flex items-center justify-center shrink-0">
                      {checked && <Check size={12} style={{ color: C.bg }} strokeWidth={3} />}
                    </div>
                    <span style={{ color: checked ? C.chalkSoft : C.chalk, textDecoration: checked ? "line-through" : "none" }} className="text-sm">{m.text}</span>
                  </button>
                );
              })}
            </div>

            <div>
              <span style={{ color: C.gold }} className="text-[10px] uppercase font-bold">Cómo entrar</span>
              <p style={{ color: C.chalk }} className="text-sm leading-relaxed mt-1">{c.comoEntrar}</p>
            </div>
            <div>
              <span style={{ color: C.gold }} className="text-[10px] uppercase font-bold">Cuándo suelen abrir</span>
              <p style={{ color: C.chalk }} className="text-sm leading-relaxed mt-1">{c.cuando}</p>
            </div>
            {c.link ? (
              <CopyableLink url={c.link} />
            ) : (
              <span style={{ color: C.chalkSoft }} className="text-xs italic">Sin enlace verificado directo — busca en la web oficial del club.</span>
            )}
            {c.verificado && (
              <span style={{ background: C.goldSoft, color: C.gold }} className="text-[9px] font-bold uppercase px-2 py-0.5 rounded-full self-start">Enlace verificado</span>
            )}
            {c.notaPersonal && (
              <div style={{ background: C.panelSoft, border: `1px solid ${C.gold}` }} className="rounded-xl p-3">
                <span style={{ color: C.gold }} className="text-[10px] uppercase font-bold">Tu nota personal</span>
                <p style={{ color: C.chalk }} className="text-sm leading-relaxed mt-1">{c.notaPersonal}</p>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function App() {
  const [active, setActive] = useState("dashboard");
  const [loaded, setLoaded] = useState(false);
  const [profile, setProfile] = useState({});
  const [checks, setChecks] = useState({});
  const [objectives, setObjectives] = useState({});
  const [clubEntries, setClubEntries] = useState([]);
  const [statsLog, setStatsLog] = useState([]);
  const [activityDates, setActivityDates] = useState([]);
  const [sessionsAwarded, setSessionsAwarded] = useState({});
  const [xp, setXp] = useState(0);
  const [confetti, setConfetti] = useState(false);
  const [customSessions, setCustomSessions] = useState({});
  const [notes, setNotes] = useState([]);
  const [customCategories, setCustomCategories] = useState([]);
  const [customSessionsList, setCustomSessionsList] = useState({});
  const [weeklyPlan, setWeeklyPlan] = useState({});
  const [extraHabits, setExtraHabits] = useState([]);
  const [canteraChecks, setCanteraChecks] = useState({});
  const [targetDate, setTargetDateState] = useState(null);
  const [rayoMatches, setRayoMatches] = useState([]);

  useEffect(() => {
    (async () => {
      const load = async (key, fallback) => {
        try { const r = await window.storage.get(key); return r && r.value ? JSON.parse(r.value) : fallback; }
        catch (e) { return fallback; }
      };
      setProfile(await load(K.profile, {}));
      const prog = await load(K.progress, { checks: {}, sessionsAwarded: {} });
      setChecks(prog.checks || {});
      setSessionsAwarded(prog.sessionsAwarded || {});
      setObjectives(await load(K.objectives, {}));
      setClubEntries(await load(K.club, []));
      setStatsLog(await load(K.stats, []));
      setActivityDates(await load(K.activity, []));
      setCustomSessions(await load(K.customSessions, {}));
      setNotes(await load(K.notes, []));
      setCustomCategories(await load(K.customCategories, []));
      setCustomSessionsList(await load(K.customSessionsList, {}));
      const loadedPlan = await load(K.weeklyPlan, {});
      if (Object.keys(loadedPlan).length === 0) {
        const seeded = {
          Martes: [{ id: "plan-seed-mar", text: "Entreno con el Rayo Alcobendas", done: false }],
          Miércoles: [{ id: "plan-seed-mie", text: "Entreno con el Rayo Alcobendas", done: false }],
          Viernes: [{ id: "plan-seed-vie", text: "Entreno con el Rayo Alcobendas", done: false }],
        };
        setWeeklyPlan(seeded);
        window.storage.set(K.weeklyPlan, JSON.stringify(seeded)).catch(() => {});
      } else {
        setWeeklyPlan(loadedPlan);
      }
      setExtraHabits(await load(K.extraHabits, []));
      setCanteraChecks(await load(K.canteraChecks, {}));
      setTargetDateState(await load(K.targetDate, null));
      setRayoMatches(await load(K.rayoMatches, []));
      const gam = await load(K.gamification, { xp: 0 });
      setXp(gam.xp || 0);
      setLoaded(true);
    })();
  }, []);

  const setTargetDate = (dateStr) => {
    setTargetDateState(dateStr);
    window.storage.set(K.targetDate, JSON.stringify(dateStr)).catch(() => {});
  };

  const addRayoMatch = (matchObj) => {
    const next = [...rayoMatches, matchObj];
    setRayoMatches(next);
    window.storage.set(K.rayoMatches, JSON.stringify(next)).catch(() => {});
  };

  const deleteRayoMatch = (id) => {
    const next = rayoMatches.filter((m) => m.id !== id);
    setRayoMatches(next);
    window.storage.set(K.rayoMatches, JSON.stringify(next)).catch(() => {});
  };

  const toggleCanteraMission = (canteraId, missionId) => {
    const key = `${canteraId}:${missionId}`;
    const next = { ...canteraChecks, [key]: !canteraChecks[key] };
    setCanteraChecks(next);
    window.storage.set(K.canteraChecks, JSON.stringify(next)).catch(() => {});
    const allDone = CANTERA_MISIONES.every((m) => next[`${canteraId}:${m.id}`]);
    if (allDone && next[key]) triggerConfetti();
  };

  const addHabit = (habitObj) => {
    const next = [...extraHabits, habitObj];
    setExtraHabits(next);
    window.storage.set(K.extraHabits, JSON.stringify(next)).catch(() => {});
  };
  const deleteHabit = (habitId) => {
    const next = extraHabits.filter((h) => h.id !== habitId);
    setExtraHabits(next);
    window.storage.set(K.extraHabits, JSON.stringify(next)).catch(() => {});
  };

  const exportBackup = () => {
    const backup = {
      exportedAt: new Date().toISOString(),
      profile, checks, sessionsAwarded, objectives, clubEntries, statsLog,
      activityDates, customSessions, notes, customCategories, customSessionsList,
      weeklyPlan, extraHabits, xp,
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `andres-app-backup-${todayKey()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const importBackup = (file, onDone) => {
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const data = JSON.parse(reader.result);
        if (data.profile) setProfile(data.profile);
        if (data.checks) setChecks(data.checks);
        if (data.sessionsAwarded) setSessionsAwarded(data.sessionsAwarded);
        if (data.objectives) setObjectives(data.objectives);
        if (data.clubEntries) setClubEntries(data.clubEntries);
        if (data.statsLog) setStatsLog(data.statsLog);
        if (data.activityDates) setActivityDates(data.activityDates);
        if (data.customSessions) setCustomSessions(data.customSessions);
        if (data.notes) setNotes(data.notes);
        if (data.customCategories) setCustomCategories(data.customCategories);
        if (data.customSessionsList) setCustomSessionsList(data.customSessionsList);
        if (data.weeklyPlan) setWeeklyPlan(data.weeklyPlan);
        if (data.extraHabits) setExtraHabits(data.extraHabits);
        if (typeof data.xp === "number") setXp(data.xp);
        // Persistir todo también en storage
        await Promise.all([
          window.storage.set(K.profile, JSON.stringify(data.profile || {})),
          window.storage.set(K.progress, JSON.stringify({ checks: data.checks || {}, sessionsAwarded: data.sessionsAwarded || {} })),
          window.storage.set(K.objectives, JSON.stringify(data.objectives || {})),
          window.storage.set(K.club, JSON.stringify(data.clubEntries || [])),
          window.storage.set(K.stats, JSON.stringify(data.statsLog || [])),
          window.storage.set(K.activity, JSON.stringify(data.activityDates || [])),
          window.storage.set(K.customSessions, JSON.stringify(data.customSessions || {})),
          window.storage.set(K.notes, JSON.stringify(data.notes || [])),
          window.storage.set(K.customCategories, JSON.stringify(data.customCategories || [])),
          window.storage.set(K.customSessionsList, JSON.stringify(data.customSessionsList || {})),
          window.storage.set(K.weeklyPlan, JSON.stringify(data.weeklyPlan || {})),
          window.storage.set(K.extraHabits, JSON.stringify(data.extraHabits || [])),
          window.storage.set(K.gamification, JSON.stringify({ xp: data.xp || 0 })),
        ]);
        onDone(true);
      } catch (e) {
        onDone(false);
      }
    };
    reader.readAsText(file);
  };

  const persistPlan = (next) => {
    setWeeklyPlan(next);
    window.storage.set(K.weeklyPlan, JSON.stringify(next)).catch(() => {});
  };
  const addPlanItem = (day, text) => {
    const next = { ...weeklyPlan, [day]: [...(weeklyPlan[day] || []), { id: `plan-${Date.now()}`, text, done: false }] };
    persistPlan(next);
  };
  const togglePlanItem = (day, id) => {
    const next = { ...weeklyPlan, [day]: (weeklyPlan[day] || []).map((i) => (i.id === id ? { ...i, done: !i.done } : i)) };
    persistPlan(next);
  };
  const deletePlanItem = (day, id) => {
    const next = { ...weeklyPlan, [day]: (weeklyPlan[day] || []).filter((i) => i.id !== id) };
    persistPlan(next);
  };

  useEffect(() => { if (loaded) window.storage.set(K.profile, JSON.stringify(profile)).catch(() => {}); }, [profile, loaded]);
  useEffect(() => { if (loaded) window.storage.set(K.objectives, JSON.stringify(objectives)).catch(() => {}); }, [objectives, loaded]);
  useEffect(() => { if (loaded) window.storage.set(K.gamification, JSON.stringify({ xp })).catch(() => {}); }, [xp, loaded]);

  const saveCustomItems = (sessionId, items) => {
    const next = { ...customSessions };
    if (items === null) delete next[sessionId];
    else next[sessionId] = items;
    setCustomSessions(next);
    window.storage.set(K.customSessions, JSON.stringify(next)).catch(() => {});
  };

  const addCategory = (categoryObj) => {
    const next = [...customCategories, categoryObj];
    setCustomCategories(next);
    window.storage.set(K.customCategories, JSON.stringify(next)).catch(() => {});
  };

  const addSessionToCategory = (categoryKey, sessionObj) => {
    const next = { ...customSessionsList, [categoryKey]: [...(customSessionsList[categoryKey] || []), sessionObj] };
    setCustomSessionsList(next);
    window.storage.set(K.customSessionsList, JSON.stringify(next)).catch(() => {});
  };

  const deleteSession = (sessionId) => {
    const next = {};
    for (const key of Object.keys(customSessionsList)) {
      next[key] = customSessionsList[key].filter((s) => s.id !== sessionId);
    }
    setCustomSessionsList(next);
    window.storage.set(K.customSessionsList, JSON.stringify(next)).catch(() => {});
  };

  const addNote = async (text) => {
    const entry = { id: `note-${Date.now()}`, date: new Date().toISOString(), text };
    const next = [entry, ...notes];
    setNotes(next);
    try { await window.storage.set(K.notes, JSON.stringify(next)); } catch (e) {}
  };

  const deleteNote = async (id) => {
    const next = notes.filter((n) => n.id !== id);
    setNotes(next);
    try { await window.storage.set(K.notes, JSON.stringify(next)); } catch (e) {}
  };

  const triggerConfetti = () => { setConfetti(true); setTimeout(() => setConfetti(false), 1800); };

  const markActivity = useCallback((dates) => {
    const key = todayKey();
    if (!dates.includes(key)) {
      const next = [...dates, key];
      setActivityDates(next);
      window.storage.set(K.activity, JSON.stringify(next)).catch(() => {});
      return next;
    }
    return dates;
  }, []);

  const toggleCheck = (sessionId, idx, total, dateKey) => {
    const day = dateKey || todayKey();
    const key = `${sessionId}:${idx}:${day}`;
    const nextChecks = { ...checks, [key]: !checks[key] };
    if (checks[key]) delete nextChecks[`${key}:rating`]; // unchecking clears the quick feeling tag
    setChecks(nextChecks);
    const newXp = xp + (nextChecks[key] ? 10 : -10);
    markActivity(activityDates);

    const doneCount = Array.from({ length: total }).filter((_, i) => nextChecks[`${sessionId}:${i}:${day}`]).length;
    const awardKey = `${sessionId}:${day}`;
    let nextAwarded = sessionsAwarded;
    let bonusXp = 0;
    if (doneCount === total && !sessionsAwarded[awardKey]) {
      nextAwarded = { ...sessionsAwarded, [awardKey]: true };
      bonusXp = 50;
      triggerConfetti();
    } else if (doneCount < total && sessionsAwarded[awardKey]) {
      nextAwarded = { ...sessionsAwarded };
      delete nextAwarded[awardKey];
    }
    setSessionsAwarded(nextAwarded);
    const finalXp = Math.max(0, newXp + bonusXp);
    setXp(finalXp);
    window.storage.set(K.progress, JSON.stringify({ checks: nextChecks, sessionsAwarded: nextAwarded })).catch(() => {});
  };

  const rateExercise = (sessionId, idx, dateKey, value) => {
    const key = `${sessionId}:${idx}:${dateKey}:rating`;
    const nextChecks = { ...checks, [key]: value };
    setChecks(nextChecks);
    window.storage.set(K.progress, JSON.stringify({ checks: nextChecks, sessionsAwarded })).catch(() => {});
  };

  const toggleObjective = (id) => {
    const next = { ...objectives, [id]: !objectives[id] };
    setObjectives(next);
    if (next[id]) triggerConfetti();
  };

  const saveClubEntry = async (entry) => {
    const next = [entry, ...clubEntries];
    setClubEntries(next);
    setXp((x) => x + 30);
    markActivity(activityDates);
    try { await window.storage.set(K.club, JSON.stringify(next)); } catch (e) {}
  };

  const addStat = async (entry) => {
    const existing = statsLog.find((s) => s.date === entry.date) || {};
    const merged = { ...existing, ...entry };
    const next = [...statsLog.filter((s) => s.date !== entry.date), merged];
    next.sort((a, b) => a.date.localeCompare(b.date));
    setStatsLog(next);
    markActivity(activityDates);
    try { await window.storage.set(K.stats, JSON.stringify(next)); } catch (e) {}
  };

  const streak = computeStreak(activityDates);
  const sessionsDone = Object.keys(sessionsAwarded).length;
  const gami = { xp, level: levelFromXp(xp).level, streak, sessionsDone, clubEntries: clubEntries.length };

  if (!loaded) {
    return <div style={{ background: C.bg, color: C.chalkSoft }} className="h-screen w-full flex items-center justify-center text-sm">Cargando...</div>;
  }

  return (
    <div style={{ background: C.bg }} className="h-screen w-full relative overflow-hidden">
      <Confetti show={confetti} />
      <div className="absolute top-0 left-0 right-0 z-10 px-5 pt-4 pb-2 flex items-center gap-3 pointer-events-none" style={{ background: "linear-gradient(to bottom, rgba(255,255,255,0.96), rgba(255,255,255,0.7) 70%, transparent)" }}>
        <div style={{ background: C.gold, color: C.bg }} className="w-9 h-9 rounded-full flex items-center justify-center font-black text-sm shrink-0">{profile.number || "5"}</div>
        <div>
          <div style={{ color: C.chalkSoft, letterSpacing: "0.15em" }} className="text-[9px] uppercase font-semibold">{profile.club || "RC Alcobendas"}</div>
          <div style={{ color: C.chalk }} className="text-sm font-black uppercase">{profile.name || "Andrés"} · Nv.{gami.level}</div>
        </div>
      </div>

      <div className="h-full w-full">
        {active === "dashboard" && <Dashboard profile={profile} setProfile={setProfile} gami={gami} objectives={objectives} toggleObjective={toggleObjective} weeklyPlan={weeklyPlan} togglePlanItem={togglePlanItem} notes={notes} clubEntries={clubEntries} statsLog={statsLog} setActive={setActive} exportBackup={exportBackup} importBackup={importBackup} />}
        {active === "rutinas" && (
          <RutinasTab
            checks={checks}
            onToggle={toggleCheck}
            onRate={rateExercise}
            customSessions={customSessions}
            onSaveCustomItems={saveCustomItems}
            customCategories={customCategories}
            onAddCategory={addCategory}
            customSessionsList={customSessionsList}
            onAddSession={addSessionToCategory}
            onDeleteSession={deleteSession}
          />
        )}
        {active === "planner" && <PlannerTab plan={weeklyPlan} addPlanItem={addPlanItem} togglePlanItem={togglePlanItem} deletePlanItem={deletePlanItem} />}
        {active === "habitos" && (
          <HabitosTab
            checks={checks}
            onToggle={toggleCheck}
            onRate={rateExercise}
            customSessions={customSessions}
            onSaveCustomItems={saveCustomItems}
            extraHabits={extraHabits}
            onAddHabit={addHabit}
            onDeleteHabit={deleteHabit}
          />
        )}
        {active === "biblioteca" && <BibliotecaTab />}
        {active === "canteras" && <CanterasTab canteraChecks={canteraChecks} onToggleMission={toggleCanteraMission} targetDate={targetDate} setTargetDate={setTargetDate} matches={rayoMatches} addMatch={addRayoMatch} deleteMatch={deleteRayoMatch} clubEntries={clubEntries} />}
        {active === "entrenador" && <EntrenadorTab clubEntries={clubEntries} saveClubEntry={saveClubEntry} statsLog={statsLog} profile={profile} gami={gami} addStat={addStat} />}
        {active === "progreso" && <ProgresoTab statsLog={statsLog} addStat={addStat} clubEntries={clubEntries} gami={gami} />}
      </div>

      <div className="absolute bottom-0 left-0 right-0 z-20 px-1 pt-2 pb-3 flex gap-0 justify-between pointer-events-none" style={{ background: "linear-gradient(to top, rgba(255,255,255,0.98), rgba(255,255,255,0.85))", borderTop: "1px solid #E4E7EC" }}>
        {TABS.map((t) => {
          const Icon = t.icon;
          const isActive = active === t.key;
          return (
            <button key={t.key} onClick={() => setActive(t.key)} style={{ color: isActive ? C.gold : C.chalkSoft }} className="flex flex-col items-center gap-0.5 px-0.5 py-1 pointer-events-auto min-w-0 flex-1">
              <Icon size={16} strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[7px] font-bold uppercase leading-none text-center truncate w-full">{t.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
