import type { TravelVocabulary } from '@lingoquest/offline-engine';
import { getVoiceCharacterId } from './registry';

export function travelTeachingPurpose(chapterId: string, phrase: string) {
  if (chapterId === 'home' && phrase === 'my name') return 'vocabulary-example' as const;
  if (chapterId === 'home' && phrase === "It's nice to meet you.") return 'npc-reply' as const;
  return chapterId === 'toronto' && /^[A-Z](?:, [A-Z])+\.$/.test(phrase)
    ? ('travel-vocabulary' as const)
    : ('grammar-example' as const);
}

export function travelVocabularyVoice(
  chapterId: string,
  word: TravelVocabulary,
  kind: 'term' | 'example',
) {
  const speaker = kind === 'term' ? word.storyPrompt?.speaker : word.exampleBy;
  return {
    purpose:
      kind === 'term'
        ? chapterId === 'toronto' && ['photo ID', 'attend'].includes(word.term)
          ? ('travel-vocabulary' as const)
          : ('vocabulary' as const)
        : ('vocabulary-example' as const),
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
  'foundation-digits-quantity': 'sam',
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
  'miami-ever-listen': 'luz',
  'miami-when-past-listen': 'sam',
  'miami-ready-listen': 'luz',
  'miami-transfer-listen': 'miami.ana',
  'miami-ever-listen-guided': 'narrator',
  'miami-ever-listen-confirm': 'narrator',
  'miami-ever-listen-later': 'narrator',
  'miami-when-past-listen-guided': 'narrator',
  'miami-when-past-listen-confirm': 'narrator',
  'miami-when-past-listen-later': 'narrator',
  'miami-ready-listen-guided': 'narrator',
  'miami-ready-listen-confirm': 'narrator',
  'miami-ready-listen-later': 'narrator',
};

const hongKongListeningSpeakers: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries({
    compare: 'new-york.mei',
    'best-route': 'sam',
    routes: 'new-york.mei',
    interview: 'luz',
  }).flatMap(([topic, characterId]) =>
    ['', '-guided', '-confirm', '-later'].map((suffix) => [
      `hong-kong-${topic}-listen${suffix}`,
      characterId,
    ]),
  ),
);

const wellingtonReviewSpeakers: Readonly<Record<string, string>> = {
  'wellington-synthesis-guided': 'sam',
  'wellington-synthesis-confirm': 'luz',
  'wellington-synthesis-later': 'sam',
};

const nairobiSpeakers: Readonly<Record<string, string>> = {
  'nairobi-meeting-listen': 'kenya.wanjiku',
  'nairobi-david-listen': 'kenya.david',
  'nairobi-amina-listen': 'kenya.amina',
  'nairobi-decision-listen': 'kenya.wanjiku',
  'nairobi-minutes-listen': 'kenya.wanjiku',
  'nairobi-hesitation-listen': 'kenya.amina',
  'nairobi-needs-listen': 'luz',
};

export function travelListeningVoice(
  chapterId: string,
  activityId: string,
  phrase?: string,
  installedVoiceRevision?: number,
) {
  if (
    chapterId === 'home' &&
    activityId === 'foundation-digits-quantity' &&
    installedVoiceRevision !== undefined &&
    installedVoiceRevision < 7
  )
    return;
  if (chapterId === 'home' && activityId === 'travel_hello_recognize' && phrase === 'Hi')
    return { characterId: 'sam', context: 'home/foundation-greetings-listen@voice-1' };
  if (chapterId === 'antarctica' && activityId.startsWith('antarctica-')) {
    const part = activityId.match(/-exit-[a-z]+-(\d)$/);
    const characterId = part
      ? ['narrator', 'luz', 'sam', 'luz', 'sam', 'narrator'][Number(part[1])]
      : /-(field|request|dispatch)$/.test(activityId)
        ? 'antarctica.inez'
        : /-(delay|club)$/.test(activityId)
          ? 'sam'
          : 'luz';
    return { characterId, context: chapterId + '/' + activityId + '@voice-1' };
  }
  if (chapterId === 'south-africa' && activityId.startsWith('cape-')) {
    const speakers: Record<string, string> = {
      'cape-lebo-listen': 'south-africa.lebo',
      'cape-sofia-listen': 'south-africa.sofia',
      'cape-log-listen': 'south-africa.lebo',
      'cape-advice-listen': 'south-africa.sofia',
      'cape-connected-listen': 'sam',
      'cape-editor-listen': 'sam',
      'cape-explainer-listen': 'luz',
      'cape-argument-listen': 'luz',
    };
    return {
      characterId: speakers[activityId] ?? 'narrator',
      context: chapterId + '/' + activityId + '@voice-1',
    };
  }
  if (chapterId === 'kenya' && activityId.startsWith('nairobi-')) {
    const characterId =
      nairobiSpeakers[activityId] ??
      (/-(guided|confirm|later)$/.test(activityId) ? 'narrator' : undefined);
    if (characterId) return { characterId, context: chapterId + '/' + activityId + '@voice-1' };
  }
  if (chapterId === 'new-zealand' && activityId.startsWith('wellington-')) {
    const main = !/-(guided|confirm|later)$/.test(activityId);
    return {
      characterId: !main
        ? (wellingtonReviewSpeakers[activityId] ?? 'narrator')
        : /^wellington-(part-|synthesis)/.test(activityId)
          ? 'luz'
          : 'sam',
      context: chapterId + '/' + activityId + '@voice-1',
    };
  }
  if (
    chapterId === 'australia' &&
    /^sydney-.*-listen(?:-guided|-confirm|-later)?$/.test(activityId)
  ) {
    const speaker: Record<string, string> = {
      forecast: 'australia.radio',
      advisory: 'australia.guia',
      sam: 'sam',
      luz: 'luz',
      needs: 'luz',
      brief: 'australia.guia',
      outlook: 'australia.radio',
    };
    return {
      characterId: activityId.endsWith('-listen')
        ? (speaker[activityId.split('-')[1]] ?? 'narrator')
        : 'narrator',
      context: chapterId + '/' + activityId + '@voice-1',
    };
  }
  if (
    chapterId === 'tokyo' &&
    /^tokyo-(exit-[a-z]+|.*-listen(?:-guided|-confirm|-later)?)$/.test(activityId)
  ) {
    const characterId: string = /-(scope|notice|venue)-listen$/.test(activityId)
      ? 'tokyo.haru'
      : /-(guest|progress|absence)-listen$/.test(activityId)
        ? 'tokyo.eva'
        : /-(early|milestones|rumor)-listen$/.test(activityId)
          ? 'sam'
          : /-(wait|obstacle)-listen$/.test(activityId)
            ? 'luz'
            : 'narrator';
    return { characterId, context: chapterId + '/' + activityId + '@voice-1' };
  }
  if (
    chapterId === 'singapore' &&
    /^singapore-.*-listen(?:-guided|-confirm|-later)?$/.test(activityId)
  ) {
    const characterId = /-(throat|head|pattern|confusion)-listen$/.test(activityId)
      ? 'singapore.noah'
      : activityId === 'singapore-booking-listen'
        ? 'singapore.aisha'
        : 'narrator';
    return { characterId, context: chapterId + '/' + activityId + '@voice-1' };
  }
  if (
    chapterId === 'cairo' &&
    /^cairo-(notice|profiles|relay|jules|clarification|final|workshop)-listen(?:-guided|-confirm|-later)?$/.test(
      activityId,
    )
  ) {
    const characterId =
      !activityId.endsWith('-listen') || activityId === 'cairo-workshop-listen'
        ? 'narrator'
        : activityId === 'cairo-jules-listen'
          ? 'cairo.jules'
          : activityId === 'cairo-clarification-listen'
            ? 'sam'
            : 'cairo.salma';
    return { characterId, context: chapterId + '/' + activityId + '@voice-1' };
  }
  if (chapterId === 'rome' && /^istanbul-.*-listen(?:-guided|-confirm|-later)?$/.test(activityId)) {
    const characterId = !activityId.endsWith('-listen')
      ? 'narrator'
      : activityId === 'istanbul-maya-listen'
        ? 'rome.maya'
        : 'rome.deniz';
    return { characterId, context: chapterId + '/' + activityId + '@voice-1' };
  }
  if (chapterId === 'paris') {
    const role = /^paris-(photos|wood|review|sam|luz)-listen(?:-guided|-confirm|-later)?$/.exec(
      activityId,
    )?.[1];
    const speakers: Record<string, string> = {
      photos: 'paris.nina',
      wood: 'paris.alex',
      review: 'narrator',
      sam: 'sam',
      luz: 'luz',
    };
    if (role)
      return { characterId: speakers[role], context: chapterId + '/' + activityId + '@voice-1' };
  }
  if (
    chapterId === 'london' &&
    /^london-(alert|backup|desk)-listen(?:-guided|-confirm|-later)?$/.test(activityId)
  ) {
    const characterId = activityId.startsWith('london-alert-')
      ? 'london.aviso-del-metro'
      : activityId.startsWith('london-backup-')
        ? 'london.ellis'
        : 'london.robin';
    return { characterId, context: chapterId + '/' + activityId + '@voice-1' };
  }
  if (
    chapterId === 'toronto' &&
    /^toronto-(?:(?:exist|rules|book|arrangement|invite|a2-check)-listen(?:-guided|-confirm|-later)?|exit-(?:library|bikes|ferry|repair|museum|tools))$/.test(
      activityId,
    )
  ) {
    const characterId = activityId.startsWith('toronto-rules-')
      ? 'toronto.taylor'
      : activityId.startsWith('toronto-arrangement-')
        ? 'luz'
        : activityId.startsWith('toronto-invite-')
          ? 'sam'
          : 'narrator';
    return { characterId, context: chapterId + '/' + activityId + '@voice-1' };
  }
  const speakers =
    chapterId === 'home'
      ? homeListeningSpeakers
      : chapterId === 'miami'
        ? miamiListeningSpeakers
        : chapterId === 'new-york'
          ? hongKongListeningSpeakers
          : undefined;
  if (!speakers || !Object.hasOwn(speakers, activityId)) return;
  const characterId = speakers[activityId];
  return { characterId, context: `${chapterId}/${activityId}@voice-1` };
}
