import type { TravelVocabulary } from '@lingoquest/offline-engine';
import { getVoiceCharacterId } from './registry';

export function travelVocabularyVoice(
  chapterId: string,
  word: TravelVocabulary,
  kind: 'term' | 'example',
) {
  const speaker = kind === 'term' ? word.storyPrompt?.speaker : word.exampleBy;
  return {
    purpose: kind === 'term' ? ('vocabulary' as const) : ('vocabulary-example' as const),
    characterId: speaker ? getVoiceCharacterId(chapterId, speaker) : undefined,
    context: kind === 'term' ? word.teaches?.map(({ id }) => id).join(',') : undefined,
  };
}

const homeListeningSpeakers: Readonly<Record<string, 'sam' | 'luz'>> = {
  travel_hello_recognize: 'sam',
  travel_bus_listen: 'sam',
  travel_bus_dictation: 'luz',
  'foundation-greetings-listen': 'sam',
  'foundation-letters-a-listen': 'luz',
  'foundation-letters-b-listen': 'luz',
  'foundation-letters-c-listen': 'luz',
  'foundation-letters-d-listen': 'luz',
  'foundation-names-order-listen': 'luz',
  'foundation-digits-listen': 'sam',
  'foundation-digits-phone': 'luz',
  'foundation-teens-listen': 'luz',
  'foundation-repair-command': 'luz',
  'foundation-bag-listen': 'luz',
  'foundation-sounds-vowel-listen': 'luz',
  'foundation-sounds-end-listen': 'luz',
  'foundation-transfer-bus-listen': 'luz',
  'foundation-review-eight-guided': 'sam',
};

export function travelListeningVoice(chapterId: string, activityId: string) {
  if (chapterId !== 'home' || !Object.hasOwn(homeListeningSpeakers, activityId)) return;
  const characterId = homeListeningSpeakers[activityId];
  return { characterId, context: `${chapterId}/${activityId}@voice-1` };
}
