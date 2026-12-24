import { activities } from './b2-activities';
import { missionId, topics, objective, line, requirements, type Scene } from './cape-town-lessons';
export type { Task } from './b2-activities';
export const { task, series, choice, journal, oral, dialogue, practice } = activities<Scene>(
  'cape-',
  missionId,
  (scene) => objective(topics[scene]),
  requirements,
  line,
);
