import {
  canonicalStringify,
  galleryInquiries,
  type GalleryState,
  type GalleryTurn,
  type GalleryConsent,
} from '@lingoquest/course-pack';
import type { Answer } from '@lingoquest/contracts';
import type { TravelExerciseStep, TravelMission } from './travel-content';
import type { ScenarioVerdict } from './scenario';
import { assessGallery } from './gallery-assessment';
import { storyReplyIndex } from './transport';

const sequence: GalleryTurn[][] = [
  ['rules', 'ask'],
  ['scope', 'confirm', 'guest', 'decline'],
  ['wait', 'early', 'fit', 'prefer', 'offer'],
  ['progress', 'milestones', 'obstacle', 'decision', 'summary'],
  [...galleryInquiries, 'assign'],
  ['status', 'plan', 'report', 'delivery', 'who', 'conditional'],
  ['venue', 'rumor', 'change', 'clarify', 'revise', 'notify'],
];
export const isGalleryInquiry = (turn?: GalleryTurn): turn is (typeof galleryInquiries)[number] =>
  galleryInquiries.some((t) => t === turn);
export const known = (state: GalleryState, turn: GalleryTurn) =>
  state.history.some((h) => h.turn === turn);
type Request = Pick<GalleryConsent, 'subject' | 'action' | 'purpose' | 'audience'> & {
  flash?: boolean;
  visitors?: boolean;
};
const journal: Request = {
  subject: 'origami',
  action: 'photograph',
  purpose: 'journal',
  audience: 'private',
};
const exhibition: Request = {
  subject: 'drawing',
  action: 'display',
  purpose: 'exhibition',
  audience: 'gallery',
};
const printing: Request = {
  subject: 'labels',
  action: 'print',
  purpose: 'exhibition',
  audience: 'gallery',
};
const authority = (scope: Request) =>
  scope.subject === 'origami' || scope.subject === 'labels' ? 'Haru' : 'Eva';
export function galleryDecision(state: GalleryState, request: Request): GalleryConsent['decision'] {
  const record = [...state.permissions]
    .reverse()
    .find(
      (p) =>
        p.subject === request.subject &&
        p.action === request.action &&
        p.audience === request.audience &&
        p.purpose === request.purpose &&
        p.person === authority(request),
    );
  if (!record) return 'unknown';
  if (
    record.decision === 'conditional' &&
    ((request.flash && record.noFlash) || (request.visitors && record.noVisitors))
  )
    return 'refused';
  return record.decision;
}
export function galleryAllows(state: GalleryState, request: Request) {
  const decision = galleryDecision(state, request);
  return decision === 'granted' || decision === 'conditional';
}

const board = (assigned: boolean): GalleryState['tasks'] => [
  {
    id: 'photos',
    description: 'Preparar las fotos',
    owner: 'Luz',
    status: 'completed',
    dependsOn: [],
  },
  {
    id: 'captions',
    description: 'Terminar los pies de foto',
    owner: assigned ? 'Sam' : 'Eva',
    status: assigned ? 'assigned' : 'started',
    dependsOn: [],
  },
  {
    id: 'labels',
    description: 'Imprimir las etiquetas',
    owner: 'Haru',
    status: 'blocked',
    dependsOn: ['captions', 'approval'],
  },
];
export function beginGallery(
  mission: TravelMission,
  previous?: GalleryState,
  study = false,
): GalleryState {
  if (!study && previous && !previous.snapshot) return previous;
  const handover = study && mission.id === 'tokyo-handover';
  const change = study && mission.id === 'tokyo-change';
  return {
    snapshot: study,
    version: handover || change ? 2 : 0,
    tasks: handover || change ? board(true) : [],
    permissions: [],
    history: [],
    approval: handover || change ? 'pending' : 'unknown',
    proposed: [],
    handover: change ? 'confirmed' : 'pending',
    invitation: false,
  };
}
function eligible(state: GalleryState, turn: GalleryTurn) {
  const index = sequence.findIndex((group) => group.includes(turn));
  if (index < 0 || known(state, turn)) return false;
  if (
    !state.snapshot &&
    sequence
      .slice(0, index)
      .flat()
      .some((t) => !known(state, t))
  )
    return false;
  if (isGalleryInquiry(turn)) return true;
  return sequence[index].slice(0, sequence[index].indexOf(turn)).every((t) => known(state, t));
}
export function evaluateGallery(
  previous: GalleryState | undefined,
  step: TravelExerciseStep,
  answer: Answer,
  study: boolean,
): { verdict: ScenarioVerdict; state?: GalleryState } {
  const turn = step.galleryTurn;
  const blocked = {
    verdict: {
      outcome: 'ungradable' as const,
      targets: [],
      feedbackEs: 'Revisa el tablero y consulta las fuentes pendientes antes de continuar.',
    },
  };
  if (!previous || !turn || previous.snapshot !== study || !eligible(previous, turn))
    return blocked;
  const verdict = assessGallery(step, answer);
  if (verdict.outcome !== 'target') return { verdict };
  const text = step.exercise.options?.find((o) => o.id === answer.optionId)?.text ?? answer.text;
  if (!text) return blocked;
  const state: GalleryState = {
    ...previous,
    permissions: [...previous.permissions],
    history: [...previous.history],
  };
  const replyIndex = storyReplyIndex(step, text);
  const reply = step.storyReplies?.[replyIndex] ?? step.storyReply;
  if (
    [
      'ask',
      'confirm',
      'decline',
      'offer',
      'summary',
      'approval',
      'assign',
      'delivery',
      'who',
      'conditional',
      'clarify',
      'revise',
      'notify',
    ].includes(turn) &&
    !reply
  )
    return blocked;
  const source =
    (
      {
        scope: 'Haru',
        guest: 'Eva',
        wait: 'Luz',
        early: 'Sam',
        progress: 'Eva',
        milestones: 'Sam',
        obstacle: 'Luz',
        absence: 'Eva',
        venue: 'Haru',
        rumor: 'Sam',
        change: 'Haru',
        board: 'Equipo',
        plan: 'Equipo',
      } as Partial<Record<GalleryTurn, string>>
    )[turn] ??
    reply?.speaker ??
    (step.audio || step.exercise.passage ? 'Equipo' : 'Tú');
  const material = step.audio ?? step.exercise.passage;
  state.history.push({
    turn,
    source,
    answer: text,
    ...(material && { material }),
    ...(reply && { reply: reply.line.en }),
  });
  const decide = (scope: Request, decision: GalleryConsent['decision']) =>
    state.permissions.push({
      subject: scope.subject,
      action: scope.action,
      purpose: scope.purpose,
      audience: scope.audience,
      person: authority(scope),
      source: turn,
      decision,
      noFlash: turn === 'scope',
      noVisitors: turn === 'scope',
    });
  switch (turn) {
    case 'ask':
      decide(journal, 'requested');
      break;
    case 'scope':
      decide(journal, 'conditional');
      break;
    case 'confirm':
      if (!galleryAllows(state, journal)) return blocked;
      break;
    case 'guest':
      decide({ ...journal, subject: 'Eva' }, 'refused');
      decide(exhibition, 'granted');
      decide(
        { subject: 'drawing', action: 'publish', audience: 'public', purpose: 'online' },
        'refused',
      );
      break;
    case 'early':
      state.proposed = ['return', 'drawing'];
      break;
    case 'offer':
      if (!state.snapshot && (!galleryAllows(state, exhibition) || !galleryAllows(state, journal)))
        return blocked;
      state.agreed = replyIndex === 0 ? 'return' : 'drawing';
      state.alternative = state.agreed;
      break;
    case 'decision':
      state.notice = material;
      break;
    case 'board':
      state.original = material;
      state.tasks = board(false);
      state.version = 1;
      break;
    case 'absence':
      state.available = false;
      decide(exhibition, 'withdrawn');
      if (state.alternative === 'drawing') delete state.alternative;
      break;
    case 'approval':
      state.approval = 'pending';
      decide(printing, 'awaiting');
      break;
    case 'assign':
      if (
        state.available !== false ||
        state.approval !== 'pending' ||
        state.version !== 1 ||
        !state.original ||
        galleryDecision(state, printing) !== 'awaiting' ||
        galleryAllows(state, exhibition) ||
        canonicalStringify(state.tasks) !== canonicalStringify(board(false))
      )
        return blocked;
      state.tasks = board(true);
      state.version = 2;
      state.revised = reply?.line.en;
      state.proposed = [...state.proposed, 'signs'];
      state.alternative = 'signs';
      break;
    case 'status':
    case 'plan':
    case 'report':
    case 'delivery':
    case 'who':
    case 'conditional':
      if (
        state.version !== 2 ||
        (!study &&
          (galleryDecision(state, printing) !== 'awaiting' || state.alternative !== 'signs')) ||
        state.approval !== 'pending' ||
        canonicalStringify(state.tasks) !== canonicalStringify(board(true))
      )
        return blocked;
      if (turn === 'delivery') state.handover = 'sent';
      if (turn === 'who') {
        if (state.handover !== 'sent') return blocked;
        state.handover = 'clarified';
      }
      if (turn === 'conditional') {
        if (state.handover !== 'clarified') return blocked;
        state.handover = 'confirmed';
      }
      break;
    case 'venue':
      if (state.handover !== 'confirmed' || state.version !== 2) return blocked;
      state.notice = material;
      state.version = 3;
      break;
    case 'clarify':
      state.access = true;
      break;
    case 'revise':
      if (state.version !== 3 || !state.access || !state.notice) return blocked;
      state.revised = text;
      break;
    case 'notify':
      if (
        state.version !== 3 ||
        !state.access ||
        !state.revised ||
        state.handover !== 'confirmed' ||
        galleryAllows(state, exhibition)
      )
        return blocked;
      state.final = text;
      state.invitation = !study;
      break;
  }
  return { state, verdict };
}
