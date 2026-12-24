import type { ChapterPack } from '@lingoquest/course-pack';
import type { HomeContent } from './home-content';
import {
  plazaOpening,
  previousPlazaMeeting,
  plazaReviewSteps,
  plazaSteps,
  plazaSuccess,
  plazaRevision,
  plazaStoryRevision,
  luzWelcome,
  luzReply,
} from './plaza-lesson';

// Adapt the last reviewed Home lesson in memory while its replacement downloads.
// Adapta en memoria la última lección revisada de Casa mientras se descarga la nueva.
function upgradePlaza(home: HomeContent): HomeContent {
  const { chapter, adventure, lesson } = home;
  if (chapter.revision !== 11 || adventure.revision !== 5 || !chapter.reviewedHomeCore) return home;
  const prior = adventure.dialogues.find((d) => d.id === 'sam-asks-name');
  const optional = prior?.choices.filter((choice) => choice.id !== 'introduce-yourself') ?? [];
  const opening = plazaOpening.map((d) => ({
    ...d,
    choices: [...d.choices, ...optional],
    ...(d.id === 'sam-asks-name' && { canRepair: true as const }),
  }));
  const dialogues = adventure.dialogues.flatMap((d) => {
    if (d.id === 'sam-introduction') return opening;
    if (
      [
        'sam-introduces-luz',
        'luz-meets-traveler',
        'luz-replies-to-traveler',
        'sam-asks-name',
      ].includes(d.id)
    )
      return [];
    if (d.id !== 'luz-welcome') return [d];
    return [
      {
        ...d,
        text: luzWelcome,
        choices: d.choices.map((choice) =>
          choice.id === 'reply-to-luz-at-desk' ? { ...choice, label: luzReply } : choice,
        ),
      },
    ];
  });
  const steps = plazaSteps.map((step) =>
    step.id === previousPlazaMeeting.id ? previousPlazaMeeting : step,
  );
  const exercises = lesson.exercises.flatMap((exercise) =>
    exercise.id === 'travel_hello_recognize'
      ? steps.flatMap((step) => (step.type === 'exercise' ? [step.exercise] : []))
      : exercise.id.startsWith('travel_hello_')
        ? []
        : [exercise],
  );
  return {
    ...home,
    chapter: {
      ...chapter,
      revision: plazaRevision,
      missions: chapter.missions.map((mission) =>
        mission.id === 'hello' ? { ...mission, success: plazaSuccess, steps } : mission,
      ),
    },
    adventure: { ...adventure, revision: plazaStoryRevision, dialogues },
    lesson: { ...lesson, exercises },
  };
}

export function homeContentFromPack({
  chapterId,
  revision,
  story,
  unit,
}: ChapterPack): HomeContent | undefined {
  if (chapterId !== 'home' || !story?.runtime) return;
  const home = upgradePlaza({
    chapter: story.chapter,
    adventure: story.adventure,
    practice: story.practice,
    lesson: story.runtime.lesson,
    placement: story.runtime.placement,
    challenges: story.runtime.challenges,
    audit: story.audit,
    supportingLessons: [...(unit?.lessons ?? []), ...(story.supportingLessons ?? [])],
  } as unknown as HomeContent);
  if ((revision !== 22 && revision !== 23) || !home.chapter.reviewedHomeCore) return home;
  return {
    ...home,
    practice: [...home.practice, ...plazaReviewSteps],
    lesson: {
      ...home.lesson,
      exercises: [...home.lesson.exercises, ...plazaReviewSteps.map((step) => step.exercise)],
    },
  };
}
