import type { CourseData } from './index';

import { travelChallengePools } from './home-content';
export { travelChallengePools } from './home-content';

export const HOME_TRAVEL_TRACK = 'home_journey';
export const MIAMI_TRAVEL_TRACK = 'miami_journey';
export const ANTARCTICA_TRAVEL_TRACK = 'antarctica_journey';
export const CAPE_TOWN_TRAVEL_TRACK = 'cape_town_journey';
export const NAIROBI_TRAVEL_TRACK = 'nairobi_journey';
export const WELLINGTON_TRAVEL_TRACK = 'wellington_journey';
export const SYDNEY_TRAVEL_TRACK = 'sydney_journey';
export const TOKYO_TRAVEL_TRACK = 'tokyo_journey';
export const SINGAPORE_TRAVEL_TRACK = 'singapore_journey';
export const CAIRO_TRAVEL_TRACK = 'cairo_journey';
export const ISTANBUL_TRAVEL_TRACK = 'istanbul_journey';
export const PARIS_TRAVEL_TRACK = 'paris_journey';
export const LONDON_TRAVEL_TRACK = 'london_journey';
export const TORONTO_TRAVEL_TRACK = 'toronto_journey';
export const HONG_KONG_TRAVEL_TRACK = 'hong_kong_journey';
export const availableTravelRanks = 3;
export function practiceHomeChallengeItems<T extends { ungradable?: unknown }>(
  pool: readonly T[],
  level: number,
) {
  return pool.filter((item) => !item.ungradable).slice(0, level + 2);
}
export function travelChallengeItems(type: keyof typeof travelChallengePools, level: number) {
  return practiceHomeChallengeItems(travelChallengePools[type], level);
}

const ranks = [
  'Explorador',
  'Caminante',
  'Viajero',
  'Navegante',
  'Guía',
  'Cartógrafo',
  'Aventurero',
  'Pionero',
  'Mensajero',
  'Embajador',
  'Cronista',
  'Capitán',
  'Leyenda',
];
export const activeTravelCourse: CourseData = {
  units: [],
  lessons: {},
  placementQuestions: [],
  missions: [],
  speechDrills: [],
  challengePools: { grammar_rush: [], cloze_battle: [], reading_quest: [] },
  challengeLevels: ranks.map((name, i) => ({
    level: i + 1,
    name_es: name,
    hearts: i === 0 ? 3 : 2,
    grammar_rush_total_seconds: Math.max(30, 85 - i * 5),
    reading_clock_multiplier: 1,
    cloze_clock_multiplier: 1,
  })),
};

const adventureChallengeCourse = (nameEs: string): CourseData => ({
  ...activeTravelCourse,
  challengeLevels: [{ ...activeTravelCourse.challengeLevels[0], name_es: nameEs }],
});

export const adventureChallengeTracks = [
  {
    id: ANTARCTICA_TRAVEL_TRACK,
    chapterId: 'antarctica',
    unitId: 'lq-antarctica-capstone',
    titleEs: 'Desafíos de la Antártida',
    descriptionEs: 'Distingue permisos, condiciones y planes alternativos.',
    course: adventureChallengeCourse('El último mensaje a casa'),
  },
  {
    id: CAPE_TOWN_TRAVEL_TRACK,
    chapterId: 'south-africa',
    unitId: 'lq-cape-town-sources',
    titleEs: 'Desafíos de Ciudad del Cabo',
    descriptionEs: 'Contrasta versiones y defiende una decisión con evidencia.',
    course: adventureChallengeCourse('Dos versiones de una salida'),
  },
  {
    id: NAIROBI_TRAVEL_TRACK,
    chapterId: 'kenya',
    unitId: 'lq-nairobi-agreements',
    titleEs: 'Desafíos de Nairobi',
    descriptionEs: 'Aclara turnos, confirma responsables y negocia un relevo.',
    course: adventureChallengeCourse('Acuerdos de la jornada'),
  },
  {
    id: WELLINGTON_TRAVEL_TRACK,
    chapterId: 'new-zealand',
    unitId: 'lq-wellington-reporting',
    titleEs: 'Desafíos de Wellington',
    descriptionEs: 'Reconstruye hechos, atribuye testimonios y mide una mejora.',
    course: adventureChallengeCourse('Registros de la costa'),
  },
  {
    id: SYDNEY_TRAVEL_TRACK,
    chapterId: 'australia',
    unitId: 'lq-hobart-risk',
    titleEs: 'Desafíos de Sídney',
    descriptionEs: 'Contrasta fuentes y defiende una decisión ante un cambio.',
    course: adventureChallengeCourse('Decisiones en la costa'),
  },
  {
    id: TOKYO_TRAVEL_TRACK,
    chapterId: 'tokyo',
    unitId: 'lq-tokyo-collaboration',
    titleEs: 'Desafíos de Tokio',
    descriptionEs: 'Pide permiso, organiza tareas y resuelve cambios de plan.',
    course: adventureChallengeCourse('Una exposición entre todos'),
  },
  {
    id: MIAMI_TRAVEL_TRACK,
    chapterId: 'miami',
    unitId: 'u07',
    titleEs: 'Desafíos de Miami',
    descriptionEs: 'Practica las experiencias, las fechas y los preparativos.',
    course: adventureChallengeCourse('Intercambio en Miami'),
  },
  {
    id: HONG_KONG_TRAVEL_TRACK,
    chapterId: 'new-york',
    unitId: 'u08',
    titleEs: 'Desafíos de Hong Kong',
    descriptionEs: 'Compara rutas, lee avisos y practica una entrevista de voluntariado.',
    course: adventureChallengeCourse('Del puerto a la comunidad'),
  },
  {
    id: TORONTO_TRAVEL_TRACK,
    chapterId: 'toronto',
    unitId: 'lq-toronto-messages',
    titleEs: 'Desafíos de Toronto',
    descriptionEs: 'Revisa las reglas, las citas y los mensajes.',
    course: adventureChallengeCourse('Un sábado en Toronto'),
  },
  {
    id: SINGAPORE_TRAVEL_TRACK,
    chapterId: 'singapore',
    unitId: 'lq-singapore-followup',
    titleEs: 'Desafíos de Singapur',
    descriptionEs: 'Ordena hechos, reconoce patrones y confirma cambios.',
    course: adventureChallengeCourse('Una cita y una cámara'),
  },
  {
    id: CAIRO_TRAVEL_TRACK,
    chapterId: 'cairo',
    unitId: 'lq-cairo-instructions',
    titleEs: 'Desafíos de El Cairo',
    descriptionEs: 'Distingue reglas, transmite instrucciones y aclara excepciones.',
    course: adventureChallengeCourse('Dos entradas, un encuentro'),
  },
  {
    id: ISTANBUL_TRAVEL_TRACK,
    chapterId: 'rome',
    unitId: 'lq-rome-problems',
    titleEs: 'Desafíos de Estambul',
    descriptionEs: 'Reconstruye un incidente y distingue acuerdos, plazos y tareas pendientes.',
    course: adventureChallengeCourse('Un cambio de habitación'),
  },
  {
    id: PARIS_TRAVEL_TRACK,
    chapterId: 'paris',
    unitId: 'lq-paris-recommendations',
    titleEs: 'Desafíos de París',
    descriptionEs: 'Distingue descripciones, recomendaciones y acuerdos.',
    course: adventureChallengeCourse('Un museo en París'),
  },
  {
    id: LONDON_TRAVEL_TRACK,
    chapterId: 'london',
    unitId: 'lq-london-disruptions',
    titleEs: 'Desafíos de Londres',
    descriptionEs: 'Interpreta avisos y aclara un cambio de ruta.',
    course: adventureChallengeCourse('Un viaje por Londres'),
  },
] as const;
