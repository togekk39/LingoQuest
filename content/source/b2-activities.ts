import type { LearningError } from '@lingoquest/contracts';
import type {
  TravelExerciseStep,
  TravelStep,
} from '../../packages/offline-engine/src/travel-content';
import type { PrerequisiteReference as Ref } from '../../packages/course-pack/src/prerequisites';
import type { Translation } from '@lingoquest/contracts';

export type Task = {
  prompt: string;
  feedback: string;
  answers: string[];
  passage?: string;
  audio?: string;
  distractors?: [string, string];
  partial?: string[];
  conflicts?: string[];
  fact?: LearningError;
  form?: LearningError;
};
type Stage = 'main' | 'guided' | 'confirm' | 'later' | 'coach' | 'free';
export function activities<Scene extends string>(
  prefix: string,
  missionId: (scene: Scene) => string,
  target: (scene: Scene) => string,
  requirements: (scene: Scene, texts: string[]) => Ref[],
  line: (en: string, es: string) => Translation,
) {
  const practice: TravelExerciseStep[] = [];
  function task(scene: Scene, name: string, data: Task, stage: Stage = 'main'): TravelExerciseStep {
    const id = prefix + name + (stage === 'main' ? '' : '-' + stage);
    const { prompt, feedback, answers, passage, audio, distractors, partial, conflicts, form } =
      data;
    const targetId = target(scene);
    const review = stage === 'guided' || stage === 'confirm' || stage === 'later';
    const guided = stage === 'guided' || stage === 'coach';
    const typed = !distractors && stage !== 'free';
    const skill = audio ? 'listening' : distractors ? 'reading' : 'writing';
    const fact = data.fact ?? 'risk_source';
    const errors = form ? [fact, form] : [fact];
    const grammar = { targetId, dimension: 'grammar_production' } as const;
    const meaning = [
      { targetId, dimension: skill },
      ...(audio && passage ? [{ targetId, dimension: 'reading' as const }] : []),
      ...(typed && audio ? [{ targetId, dimension: 'writing' as const }] : []),
    ];
    const targets = form ? [...meaning, grammar] : meaning;
    const options = distractors?.slice();
    const correct = [...id].reduce((v, c) => v + c.charCodeAt(0), 0) % 3;
    options?.splice(correct, 0, answers[0]);
    return {
      id,
      type: 'exercise',
      lessonId: targetId,
      situation: prompt,
      hint: feedback,
      requires: requirements(scene, [
        audio ?? '',
        passage ?? '',
        ...(!options ? [...answers, ...(partial ?? [])] : []),
      ]),
      targets,
      ...(typed && {
        answerEvidence: [{ answers, targets }],
        errorTargets: { [fact]: meaning, ...(form && { [form]: [grammar] }) },
      }),
      ...(stage === 'main' && { requiredReply: true }),
      ...(audio && { audio, transcript: audio, listeningButton: 'Escuchar el mensaje' }),
      ...(review && {
        reviewMissionId: missionId(scene),
        ...(!guided && { recommendUnverified: true }),
      }),
      exercise: {
        id,
        skillId: targetId,
        type: options ? 'meaning' : 'short_text',
        difficulty: 4,
        promptEs: prompt,
        acceptedAnswers: answers,
        feedbackEs: feedback,
        ...(passage && { passage }),
        ...(typed && {
          projectEnglish: true,
          ...(!answers.some((a) => a.includes('?')) && { answerIntent: 'statement' as const }),
        }),
        ...(stage === 'free' && {
          ungradable: { feedbackEs: 'Autoevaluación sin puntaje. ' + feedback },
        }),
        ...(partial && {
          communicationOnly: {
            answers: partial,
            writingOnly: true,
            feedbackEs: 'La idea se entiende. Falta completar la consigna. ' + feedback,
          },
        }),
        ...(conflicts && { contextMismatch: { answers: conflicts, feedbackEs: feedback } }),
        ...(options && {
          options: options.map((text, i) => ({ id: String(i), text })),
          optionsLanguage: 'es',
          correctOptionId: String(correct),
        }),
        learning: {
          conceptId: targetId,
          contextId: id,
          skill,
          evidence:
            stage === 'later' || name === 'screening' || name === 'transfer'
              ? 'transfer'
              : options
                ? 'understanding'
                : 'production',
          errors,
          ...(guided && { guided: true }),
          ...(review && { remediates: errors }),
          ...(options && {
            optionErrors: Object.fromEntries(
              options.flatMap((_, i) => (i === correct ? [] : [[String(i), fact]])),
            ),
          }),
        },
      },
    };
  }
  function series(scene: Scene, name: string, main: Task, variants: [Task, Task, Task]) {
    for (const [i, stage] of (['guided', 'confirm', 'later'] as const).entries())
      practice.push(task(scene, name, variants[i], stage));
    return task(scene, name, main);
  }
  function choice(
    prompt: string,
    passage: string,
    answers: [string, string, string],
    feedback: string,
    audio?: string,
  ): Task {
    return {
      prompt,
      ...(passage && { passage }),
      answers: [answers[0]],
      distractors: [answers[1], answers[2]],
      feedback,
      ...(audio && { audio }),
    };
  }
  function journal(
    scene: Scene,
    prompt: string,
    feedback: string,
    model: string,
    passage?: string,
  ) {
    return task(
      scene,
      scene + '-journal',
      {
        prompt:
          prompt +
          ' Escribe en inglés y revisa antes de enviar. Tu texto se guarda sin calificación automática.',
        feedback,
        answers: [model],
        ...(passage && { passage }),
      },
      'free',
    );
  }
  function oral(scene: Scene, text: string, phrase: string, alternative?: string): TravelStep {
    const id = missionId(scene) + '-speak';
    return {
      id,
      type: 'speak',
      text,
      phrase,
      ...(alternative && { acceptedPhrases: [phrase, alternative] }),
      exampleLabel: 'Compara después de hablar',
      speech: { selfCheck: true },
      learning: {
        conceptId: target(scene),
        contextId: id,
        skill: 'speaking',
        evidence: 'production',
        guided: true,
      },
    };
  }
  function dialogue(id: string, speaker: string, text: string, en: string, es: string): TravelStep {
    return { id: prefix + id, type: 'dialogue', text, speaker, line: line(en, es) };
  }

  return { task, series, choice, journal, oral, dialogue, practice };
}
