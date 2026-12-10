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

const miamiListeningSpeakers: Readonly<Record<string, string>> = {
  'miami-ever-listen': 'narrator',
  'miami-dated-listen': 'narrator',
  'miami-ready-listen': 'narrator',
  'miami-repair-ever-listen': 'narrator',
  'miami-repair-dated-listen': 'narrator',
  'miami-repair-ready-listen': 'narrator',
  'miami-confirm-ever-listen': 'narrator',
  'miami-confirm-dated-listen': 'narrator',
  'miami-confirm-ready-listen': 'narrator',
  'miami-confirm-ever-listen-2': 'narrator',
  'miami-confirm-dated-listen-2': 'narrator',
  'miami-confirm-ready-listen-2': 'narrator',
};

const listeningSpeakers: Readonly<Record<string, Readonly<Record<string, string>>>> = {
  home: homeListeningSpeakers,
  miami: miamiListeningSpeakers,
};

export function travelListeningVoice(chapterId: string, activityId: string) {
  const speakers = Object.hasOwn(listeningSpeakers, chapterId)
    ? listeningSpeakers[chapterId]
    : undefined;
  if (!speakers || !Object.hasOwn(speakers, activityId)) return;
  const characterId = speakers[activityId];
  return { characterId, context: `${chapterId}/${activityId}@voice-1` };
}
