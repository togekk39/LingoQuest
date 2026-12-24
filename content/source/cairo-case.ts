import type { BriefingDefinition } from '@lingoquest/course-pack';
import { bulletin, change, misunderstanding, question } from './cairo-sources';
export const briefing: BriefingDefinition = {
  version: 1,
  original: { notice: bulletin, minute: 840, place: 'main', item: 'pass' },
  current: {
    notice: change,
    minute: 840,
    place: 'north',
    reason: 'heat',
    exception: 'ramp',
    alternative: 'main',
  },
  profiles: { sam: { name: 'Sam', ramp: false }, luz: { name: 'Luz', ramp: true } },
  guide: 'inside',
  actions: ['bring', 'show', 'join'],
  prohibition: 'no-exhibition-before-check-in',
  misunderstanding,
  question,
};
