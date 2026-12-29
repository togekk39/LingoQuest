import assert from 'node:assert/strict';
import {
  findVoiceAsset,
  type ChapterPack,
  type CourseLesson,
  type CoursePayload,
  type VoicePackManifest,
} from '@lingoquest/course-pack';
import { route } from '../packages/offline-engine/src/travel-route';
import type { StoryDefinition } from '../packages/offline-engine/src/story';
import { chapter } from '../packages/offline-engine/src/travel-content';
import { getVoiceCharacterId, getVoiceProfile, voicePreviews } from '../content/voice/registry';
import {
  travelTeachingPurpose,
  travelListeningVoice,
  travelVocabularyVoice,
} from '../content/voice/travel-voice';
import bundled from '../apps/mobile/src/content/bundled-course.json';
import { chapterAdventures } from './chapter-adventures';
import { scenarioVoiceLines } from './audit-voice-scenarios';

export type VoicePurpose =
  'assessment' | 'dialogue' | 'guidance' | 'pronunciation' | 'repair' | 'teaching' | 'vocabulary';
type VoiceEntry =
  | 'BandExit'
  | 'ChapterPackView'
  | 'ChallengesScreen'
  | 'LearningFlow'
  | 'LessonReference'
  | 'MissionsFlow'
  | 'PronunciationFlow'
  | 'QuickReview'
  | 'StoryAdventure'
  | 'SpeechSettings'
  | 'TravelFlow'
  | 'TravelGuide'
  | 'TravelPlacementFlow'
  | 'TravelPronunciation';
type PriorPolicy = 'system-first' | 'authored-only' | 'npc-download' | 'npc-fixed' | 'text-only';
export type VoiceRequirement = {
  chapterId: string;
  activityId: string;
  text: string;
  context?: string;
  recordingContext?: string;
  characterIdHint?: string;
  speaker: string;
  purpose: VoicePurpose;
  category: string;
  entry: VoiceEntry;
  priorPolicy: PriorPolicy;
  scope: 'authored' | 'bounded';
};

const reviewedPronunciations: Readonly<Record<string, string>> = {
  'brazil/salvador-now/vocabulary/read': 'read.present',
  'brazil/salvador-now/vocabulary/read/example': 'read.present',
  'home/foundation-greetings-teach/example/2': 'goodbye.isolated',
  'home/foundation-digits-small-teach/example/2': 'two.clear-t',
  'home/foundation-digits-small-teach/example/7': 'books.stress',
  'home/foundation-digits-quantity': 'two.clear-t',
  'home/foundation-digits-teach/example/0': 'six.number',
  'home/foundation-teens-start-teach/example/5': 'seat.take-a',
  'home/foundation-tens-first-teach/example/7': 'two.clear-t',
  'home/foundation-transfer-prep-teach/example/7': 'six.number',
  'home/foundation-place-teach/example/5': 'wheres.isolated',
  'home/foundation-place-teach/example/11': 'library.near',
  'home/foundation-repair-command': 'read.present',
  'home/foundation-repair-instructions-teach/example/2': 'read.present',
  'home/foundation-repair-instructions-more-teach/example/2': 'close.verb',
  'home/foundation-names-order-listen': 'spelling',
  'home/hello_meet/example/0': 'meet-you.clear-t',
  'home/home-guide/hello/hello_meet/0': 'meet-you.clear-t',
  'home/luz-desk-greeting-reply': 'meet-you.clear-t',
  'home/luz-replies-to-traveler': 'meet-you.clear-t',
  'mexico/mexico-agreement/vocabulary/close': 'close.verb',
  'mexico/mexico-others/vocabulary/read': 'read.present',
  'mexico/mexico-routine/vocabulary/live': 'live.verb',
  'mexico/travel-card/1/vocabulary/2': 'live.verb',
  'mexico/travel-card/2/vocabulary/3': 'read.present',
  'mexico/travel-card/3/vocabulary/9': 'close.verb',
  'mexico/u02_l01/u02_l01_v03': 'live.verb',
  'mexico/u02_l02/u02_l02_v02': 'read.present',
};

export function pronunciationContext({ chapterId, activityId, text }: VoiceRequirement) {
  if (chapterId === 'miami' && /\bOleta\b/i.test(text)) return 'oleta.place';
  if (chapterId === 'new-york' && activityId.startsWith('hong-kong-')) {
    if (/\bMTR['’]s\b/.test(text)) return 'mtr.contraction';
    if (/(?:^|[.!?]\s+)Use the\b/.test(text)) return 'use.verb';
  }
  return (
    reviewedPronunciations[`${chapterId}/${activityId}`] ??
    (/^[A-Z](?:[ -][A-Z])+[.!?]?$/.test(text) ? 'spelling' : undefined)
  );
}

export function requestedPurpose({ category, entry, purpose }: VoiceRequirement) {
  if (
    category === 'dialogue' ||
    category === 'travel-dialogue' ||
    (category === 'fixed-npc-dialogue' && entry === 'TravelFlow')
  )
    return 'lesson-dialogue';
  if (category === 'fixed-npc-dialogue') return 'story-dialogue';
  if (category === 'travel-model') return 'pronunciation';
  if (purpose === 'guidance') return 'story-guide';
  return purpose === 'teaching' || purpose === 'dialogue' || category === 'travel-vocabulary'
    ? category === purpose
      ? 'reference'
      : category
    : purpose;
}

export function matchProductionVoice(
  manifest: VoicePackManifest,
  requirement: VoiceRequirement,
  historical = false,
) {
  const { chapterId, text, purpose, context, characterIdHint, speaker } = requirement;
  const assessment = purpose === 'assessment';
  const recordingContext = historical ? undefined : requirement.recordingContext;
  const characterId = getVoiceCharacterId(chapterId, characterIdHint ?? speaker);
  const profile = getVoiceProfile(characterId);
  const match = findVoiceAsset(manifest, chapterId, {
    phrase: text,
    purpose: requestedPurpose(requirement),
    assessment,
    context: assessment ? recordingContext : context,
    ...((!assessment || recordingContext) && {
      characterId,
      profileId: profile?.voiceProfileId,
      locale: profile?.locale,
      accent: profile?.accent,
    }),
  });
  const exactContext =
    recordingContext ??
    ([
      'new-york',
      'toronto',
      'london',
      'paris',
      'rome',
      'cairo',
      'singapore',
      'tokyo',
      'australia',
      'new-zealand',
      'kenya',
      'south-africa',
      'antarctica',
    ].includes(chapterId) && requirement.category === 'npc-reply'
      ? context
      : undefined);
  if (match && (!exactContext || match.asset.context === exactContext)) return match;
}

export function voiceRequirements(packs: Record<string, ChapterPack>) {
  const course = bundled.payload as CoursePayload;
  const requirements: VoiceRequirement[] = [];
  let chapterId = 'home';
  function add(
    activityId: string,
    text: string,
    purpose: VoicePurpose,
    entry: VoiceEntry,
    priorPolicy: PriorPolicy,
    options: {
      speaker?: string;
      characterIdHint?: string;
      context?: string;
      recordingContext?: string;
      category?: string;
      scope?: VoiceRequirement['scope'];
    } = {},
  ) {
    if (!text.trim()) return;
    requirements.push({
      chapterId,
      activityId,
      text,
      purpose,
      entry,
      priorPolicy,
      speaker: options.speaker ?? 'narrator',
      characterIdHint: options.characterIdHint,
      context: options.context,
      recordingContext: options.recordingContext,
      category: options.category ?? purpose,
      scope: options.scope ?? 'authored',
    });
  }

  function recordLesson(
    lesson: CourseLesson,
    entry: 'LearningFlow' | 'LessonReference' | 'ChapterPackView',
  ) {
    const policy = entry === 'ChapterPackView' ? 'authored-only' : 'system-first';
    const { id } = lesson;
    if (entry === 'ChapterPackView')
      for (const [index, example] of lesson.examples.entries())
        add(`${id}/example/${index}`, example.en, 'teaching', entry, policy, {
          context: `${id}:example:${index + 1}`,
          category: 'reference',
        });
    for (const word of lesson.vocabulary) {
      if (entry !== 'LessonReference')
        add(`${id}/${word.id}`, word.en, 'vocabulary', entry, policy, {
          context: word.id,
        });
      add(`${id}/${word.id}/example`, word.example.en, 'teaching', entry, policy, {
        category: 'vocabulary-example',
      });
    }
    for (const [index, example] of lesson.grammar.examples.entries())
      add(`${id}/grammar/${index}`, example.en, 'teaching', entry, policy, {
        category: 'grammar-example',
      });
    for (const [index, line] of lesson.dialogue.entries())
      add(`${id}/dialogue/${index}`, line.en, 'dialogue', entry, policy, {
        speaker: line.speaker,
        category: 'lesson-dialogue',
      });
    if (entry !== 'LessonReference')
      add(`${id}/speaking`, lesson.speakingText, 'pronunciation', entry, policy);
  }

  for (const lesson of Object.values(course.lessons)) {
    chapterId = route.find(({ unitId }) => unitId === lesson.unitId)?.id ?? 'home';
    recordLesson(lesson, 'LearningFlow');
  }
  chapterId = 'home';
  for (const cue of voicePreviews)
    add(
      `voice-preview/${cue.characterId}`,
      cue.phrase,
      cue.purpose === 'story-dialogue' ? 'dialogue' : 'vocabulary',
      'SpeechSettings',
      'authored-only',
      {
        characterIdHint: cue.characterId,
        category: cue.purpose === 'story-dialogue' ? 'fixed-npc-dialogue' : 'vocabulary',
      },
    );
  const plazaLine = chapter.missions.find(({ id }) => id === 'hello')?.vocabulary[0]?.example;
  if (plazaLine)
    add('u01_l01/goal', plazaLine.en, 'guidance', 'LearningFlow', 'system-first', {
      speaker: 'Sam',
    });
  for (const { id, textEn, category } of course.speechDrills)
    add(`course-drill/${id}`, textEn, 'pronunciation', 'PronunciationFlow', 'system-first', {
      context: category,
    });
  for (const mission of course.missions)
    for (const { id, speaker, promptEn } of mission.steps)
      add(
        `course-mission/${mission.id}/${id}`,
        promptEn,
        'dialogue',
        'MissionsFlow',
        'system-first',
        {
          speaker,
          context: id,
        },
      );
  for (const mission of chapter.missions.filter(({ optional }) => !optional)) {
    const pronunciation = new Set<string>();
    for (const word of mission.vocabulary) {
      const id = `home-guide/${mission.id}/${word.term}`;
      const term = travelVocabularyVoice(chapterId, word, 'term');
      add(id, word.term, 'vocabulary', 'TravelGuide', 'system-first', {
        characterIdHint: term.characterId,
        context: term.context,
      });
      add(`${id}/example`, word.example.en, 'teaching', 'TravelGuide', 'system-first', {
        speaker: word.exampleBy,
        category: 'vocabulary-example',
      });
      if (!pronunciation.has(word.example.en)) {
        pronunciation.add(word.example.en);
        add(id, word.example.en, 'pronunciation', 'TravelPronunciation', 'system-first');
      }
    }
    for (const step of mission.steps)
      if (step.type === 'teach')
        for (const [index, { en }] of step.examples.entries())
          add(
            `home-guide/${mission.id}/${step.id}/${index}`,
            en,
            'teaching',
            'TravelGuide',
            'system-first',
            {
              speaker: step.speaker,
              context: step.id,
              category: travelTeachingPurpose(chapterId, en),
            },
          );
  }

  for (const pack of Object.values(packs)) {
    chapterId = pack.chapterId;
    for (const [index, lesson] of [pack.lesson, ...pack.additionalLessons].entries()) {
      const id = `travel-card/${index}`;
      for (const [turn, line] of lesson.dialogue.entries())
        add(`${id}/dialogue/${turn}`, line.en, 'dialogue', 'ChapterPackView', 'authored-only', {
          speaker: line.speaker,
          category: 'travel-dialogue',
        });
      for (const [word, line] of lesson.vocabulary.entries())
        add(`${id}/vocabulary/${word}`, line.en, 'vocabulary', 'ChapterPackView', 'authored-only', {
          category: 'travel-vocabulary',
        });
      add(`${id}/model`, lesson.model.en, 'pronunciation', 'ChapterPackView', 'authored-only', {
        category: 'travel-model',
      });
      if (lesson.question.listening)
        add(
          `${id}/question`,
          lesson.question.listening.en,
          'assessment',
          'ChapterPackView',
          'authored-only',
        );
    }
    for (const lesson of pack.unit?.lessons ?? []) recordLesson(lesson, 'ChapterPackView');

    const story = chapterAdventures.get(chapterId)?.story;
    if (!story) continue;
    for (const lesson of pack.unit?.lessons ?? []) recordLesson(lesson, 'LessonReference');
    if ('supportingLessons' in story)
      for (const lesson of story.supportingLessons) recordLesson(lesson, 'LessonReference');
    if ('runtime' in story)
      for (const [index, { audio }] of story.runtime.placement.entries())
        if (audio)
          add(`placement/${index}`, audio, 'assessment', 'TravelPlacementFlow', 'authored-only');
    for (const form of story.chapter.b2Forms ?? []) {
      for (const [i, phrase] of form.audio.entries()) {
        const id = form.id + '-' + i;
        const voice = travelListeningVoice(chapterId, id)!;
        add(id, phrase, 'assessment', 'BandExit', 'authored-only', {
          characterIdHint: voice.characterId,
          recordingContext: voice.context,
        });
      }
      for (const [i, task] of [form.writing, form.explanation, form.interaction].entries())
        add(form.id + '-prompt-' + i, task.prompt, 'teaching', 'BandExit', 'authored-only', {
          category: 'grammar-example',
        });
    }
    for (const form of story.chapter.exitForms ?? []) {
      const voice = travelListeningVoice(chapterId, form.id);
      assert.ok(voice);
      add(form.id, form.audio, 'assessment', 'BandExit', 'authored-only', {
        characterIdHint: voice.characterId,
        recordingContext: voice.context,
      });
    }
    if (
      [
        'singapore',
        'tokyo',
        'australia',
        'new-zealand',
        'kenya',
        'south-africa',
        'antarctica',
      ].includes(chapterId)
    ) {
      for (const step of [
        ...story.chapter.missions.flatMap((m) => m.steps.filter((s) => s.type === 'exercise')),
        ...story.practice,
      ]) {
        const { exercise } = step;
        const phrase =
          exercise.passage ??
          (exercise.timelineEnglish ||
          exercise.projectEnglish ||
          (['tokyo', 'australia', 'new-zealand', 'kenya', 'south-africa', 'antarctica'].includes(
            chapterId,
          ) &&
            exercise.ungradable)
            ? exercise.acceptedAnswers[0]
            : undefined);
        if (
          chapterId === 'australia' &&
          step.riskTurn &&
          [
            'dispatch',
            'propose',
            'revise',
            'defend',
            'notify',
            'move',
            'objection',
            'amend',
            'announce',
          ].includes(step.riskTurn)
        )
          for (const [index, alternative] of exercise.acceptedAnswers.slice(1).entries())
            add(
              step.id + '/alternative/' + index,
              alternative,
              'teaching',
              'TravelFlow',
              'authored-only',
              { category: 'grammar-example' },
            );
        if (
          chapterId === 'australia' &&
          (step.id === 'sydney-notify' || step.id === 'sydney-amend')
        )
          add(
            step.id === 'sydney-notify'
              ? 'sydney-absent-speak/ferry'
              : 'sydney-event-speak/postpone',
            exercise.acceptedAnswers[step.id === 'sydney-notify' ? 0 : 1],
            'teaching',
            'TravelFlow',
            'authored-only',
            {
              category: 'grammar-example',
            },
          );
        if (
          (chapterId === 'new-zealand' ||
            chapterId === 'kenya' ||
            chapterId === 'south-africa' ||
            chapterId === 'antarctica') &&
          phrase
        ) {
          for (const [part, text] of phrase.split('\n\n').entries())
            add(
              step.id + '/example/' + part,
              text,
              'teaching',
              step.reviewMissionId ? 'QuickReview' : 'TravelFlow',
              'authored-only',
              { category: 'grammar-example' },
            );
          if (
            (chapterId === 'antarctica' &&
              (step.storyReplies ||
                ['antarctica-reply', 'antarctica-revision'].includes(step.id))) ||
            (chapterId === 'south-africa' &&
              [
                'cape-ask',
                'cape-again',
                'cape-decide',
                'cape-rebut',
                'cape-release',
                'cape-edition-journal-free',
              ].includes(step.id)) ||
            (chapterId === 'kenya' &&
              ['nairobi-confirm', 'nairobi-handover', 'nairobi-agreement-journal-free'].includes(
                step.id,
              ))
          )
            for (const [part, text] of exercise.acceptedAnswers[1].split('\n\n').entries())
              add(
                step.id + '/alternative/' + part,
                text,
                'teaching',
                'TravelFlow',
                'authored-only',
                { category: 'grammar-example' },
              );
          if (step.id === 'wellington-objection')
            add(
              step.id + '/alternative',
              exercise.acceptedAnswers[1],
              'teaching',
              'TravelFlow',
              'authored-only',
              { category: 'grammar-example' },
            );
        } else if (phrase)
          add(
            step.id + '/example',
            phrase,
            'teaching',
            step.reviewMissionId ? 'QuickReview' : 'TravelFlow',
            'authored-only',
            { category: 'grammar-example' },
          );
      }
      for (const ex of story.challenges.reading_quest)
        if (ex.passage)
          add(ex.id, ex.passage, 'teaching', 'ChallengesScreen', 'authored-only', {
            category: 'challenge',
          });
    }
    const adventure: StoryDefinition = story.adventure;
    for (const dialogue of adventure.dialogues) {
      if (!dialogue.line) continue;
      const npc = adventure.npcs.find(({ id }) => id === dialogue.npcId);
      add(
        dialogue.id,
        dialogue.line.en,
        npc ? 'dialogue' : 'guidance',
        'StoryAdventure',
        'system-first',
        {
          speaker: npc?.name,
          characterIdHint: npc?.id,
          category: npc ? 'fixed-npc-dialogue' : 'story-guide',
        },
      );
    }
    for (const { kind, phrase } of adventure.repairPhrases ?? [])
      add(`repair/${kind}`, phrase.en, 'repair', 'StoryAdventure', 'system-first');

    for (const mission of story.chapter.missions) {
      const policy = mission.authoredAudio ? 'authored-only' : 'system-first';
      for (const word of mission.vocabulary) {
        const id = `${mission.id}/vocabulary/${word.term}`;
        const term = travelVocabularyVoice(chapterId, word, 'term');
        add(id, word.term, 'vocabulary', 'TravelFlow', policy, {
          characterIdHint: term.characterId,
          context: term.context,
          category: term.purpose,
        });
        add(`${id}/example`, word.example.en, 'teaching', 'TravelFlow', policy, {
          speaker: word.exampleBy,
          category: 'vocabulary-example',
        });
      }
      for (const step of mission.steps) {
        if (step.type === 'dialogue' && step.line)
          add(step.id, step.line.en, 'dialogue', 'TravelFlow', policy, {
            speaker: step.speaker,
            category: step.reply
              ? travelTeachingPurpose(chapterId, step.line.en)
              : 'fixed-npc-dialogue',
          });
        if (step.type === 'teach')
          for (const [index, { en }] of step.examples.entries())
            add(`${step.id}/example/${index}`, en, 'teaching', 'TravelFlow', policy, {
              speaker: step.speaker,
              category: travelTeachingPurpose(chapterId, en),
            });
        if (step.type === 'speak') {
          add(step.id, step.phrase, 'pronunciation', 'TravelFlow', policy);
          if (
            (chapterId === 'new-zealand' ||
              chapterId === 'kenya' ||
              chapterId === 'south-africa' ||
              chapterId === 'antarctica') &&
            step.acceptedPhrases
          )
            for (const alternative of step.acceptedPhrases.slice(1))
              add(step.id + '/alternative', alternative, 'pronunciation', 'TravelFlow', policy);
        }
        if (step.type !== 'exercise') continue;
        if (step.audio) {
          const recording = travelListeningVoice(chapterId, step.id, step.audio);
          if (
            [
              'new-york',
              'toronto',
              'london',
              'paris',
              'rome',
              'cairo',
              'singapore',
              'tokyo',
              'australia',
              'new-zealand',
              'kenya',
              'south-africa',
              'antarctica',
            ].includes(chapterId)
          )
            assert.ok(recording, `Missing designated recording: ${chapterId}/${step.id}`);
          add(step.id, step.audio, 'assessment', 'TravelFlow', policy, {
            characterIdHint: recording?.characterId,
            recordingContext: recording?.context,
          });
        }
        if (step.storyReply)
          add(step.id, step.storyReply.line.en, 'dialogue', 'TravelFlow', 'npc-fixed', {
            speaker: step.storyReply.speaker,
            category: 'npc-reply',
            ...([
              'new-york',
              'toronto',
              'london',
              'paris',
              'rome',
              'cairo',
              'singapore',
              'tokyo',
              'australia',
              'new-zealand',
              'kenya',
              'south-africa',
              'antarctica',
            ].includes(chapterId) && {
              context: step.id,
            }),
          });
        for (const [index, { speaker, line }] of (step.storyReplies ?? []).entries())
          add(`${step.id}/reply/${index}`, line.en, 'dialogue', 'TravelFlow', 'npc-fixed', {
            speaker,
            category: 'npc-reply',
            ...([
              'new-york',
              'toronto',
              'london',
              'paris',
              'rome',
              'cairo',
              'singapore',
              'tokyo',
              'australia',
              'new-zealand',
              'kenya',
              'south-africa',
              'antarctica',
            ].includes(chapterId) && {
              context: step.id,
            }),
          });
      }
      const seen = new Set<string>();
      for (const { speaker, text, scope, context } of scenarioVoiceLines(mission)) {
        const key = JSON.stringify([speaker, text, context]);
        if (seen.has(key)) continue;
        seen.add(key);
        add(context ?? mission.scenario!.id, text, 'dialogue', 'TravelFlow', 'npc-download', {
          speaker,
          category: 'npc-reply',
          scope,
          context,
        });
      }
    }
    for (const { id, audio, reviewMissionId } of story.practice)
      if (audio) {
        const recording = travelListeningVoice(chapterId, id);
        if (
          [
            'new-york',
            'toronto',
            'london',
            'paris',
            'rome',
            'cairo',
            'singapore',
            'tokyo',
            'australia',
            'new-zealand',
            'kenya',
            'south-africa',
            'antarctica',
          ].includes(chapterId)
        )
          assert.ok(recording, `Missing designated recording: ${chapterId}/${id}`);
        add(id, audio, 'assessment', 'QuickReview', 'authored-only', {
          category: 'review-listening',
          context: reviewMissionId,
          characterIdHint: recording?.characterId,
          recordingContext: recording?.context,
        });
      }
  }
  return requirements;
}

export const originalCourse = bundled;
