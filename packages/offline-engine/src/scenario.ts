import { z } from 'zod';
import type { AnswerOutcome } from '@lingoquest/contracts';
import {
  canonicalStringify,
  scenarioLineSchema,
  sha256Hex,
  type ScenarioDefinition,
  type MenuScenarioDefinition,
  type MenuScenarioTurn,
  type EventScenarioDefinition,
  type ScenarioForm,
  type ScenarioItem,
  type ScenarioLine,
  type ScenarioTurn,
  type TeamScenarioDefinition,
  type PlanScenarioDefinition,
  type RouteScenarioDefinition,
  type PreparationScenarioDefinition,
} from '@lingoquest/course-pack';
import { unifiedMasteryKey, type UnifiedEvidenceTarget } from './learning-evidence';
import {
  evaluateEventTurn,
  eventScenarioStateSchema,
  type EventScenarioState,
} from './event-scenario';
import {
  evaluateTeamTurn,
  startTeamScenario,
  teamScenarioStateSchema,
  type TeamScenarioState,
} from './team-scenario';
import {
  evaluatePlanTurn,
  startPlanScenario,
  planScenarioStateSchema,
  type PlanScenarioState,
} from './plan-scenario';
import {
  evaluatePreparationTurn,
  preparationScenarioStateSchema,
  startPreparationScenario,
  type PreparationScenarioState,
} from './preparation-scenario';
import {
  evaluateRouteTurn,
  routeScenarioStateSchema,
  startRouteScenario,
  type RouteScenarioState,
} from './route-scenario';
import { parseScenarioLanguage } from './scenario-language';
import type { LearningError } from './travel-learning';

export type {
  ScenarioAction,
  ScenarioDefinition,
  ScenarioForm,
  ScenarioItem,
  ScenarioLine,
  MenuScenarioDefinition,
  MenuScenarioTurn,
  EventScenarioDefinition,
  TeamScenarioDefinition,
  PreparationScenarioDefinition,
  ScenarioTurn,
} from '@lingoquest/course-pack';

export type ParsedScenarioLine = ScenarioLine & { quantitySpecified?: boolean };

export const scenarioReplySchema = z
  .object({
    speaker: z.string().min(1).max(240),
    line: z.object({ en: z.string().min(1).max(4000), es: z.string().min(1).max(4000) }).strict(),
  })
  .strict();

const maximumScenarioLines = 30;

const menuScenarioStateSchema = z
  .object({
    scenarioId: z.string().min(1).max(100),
    definitionDigest: z.string().regex(/^[a-f0-9]{64}$/),
    phase: z.enum(['initial', 'menu', 'selected', 'confirmed', 'closed', 'complete']),
    lines: z.array(scenarioLineSchema).max(maximumScenarioLines),
    changes: z
      .array(z.object({ before: scenarioLineSchema, after: scenarioLineSchema }).strict())
      .max(20),
    total: z.number().int().nonnegative().max(300_000_000_000).optional(),
  })
  .strict();

export const scenarioStateSchema = z.union([
  menuScenarioStateSchema,
  eventScenarioStateSchema,
  teamScenarioStateSchema,
  planScenarioStateSchema,
  preparationScenarioStateSchema,
  routeScenarioStateSchema,
]);
export type MenuScenarioState = z.infer<typeof menuScenarioStateSchema>;
export type ScenarioState = z.infer<typeof scenarioStateSchema>;
export type ScenarioReply = z.infer<typeof scenarioReplySchema>;
export interface ScenarioVerdict {
  model?: string;
  outcome: AnswerOutcome;
  evidenceContext?: string;
  feedbackEs?: string;
  targets?: readonly UnifiedEvidenceTarget[];
  error?: LearningError;
}

export function rpgScenarioDigest(definition: ScenarioDefinition) {
  return sha256Hex(canonicalStringify(definition));
}

export function startScenario(definition: MenuScenarioDefinition): MenuScenarioState;
export function startScenario(definition: EventScenarioDefinition): EventScenarioState;
export function startScenario(definition: TeamScenarioDefinition): TeamScenarioState;
export function startScenario(definition: PlanScenarioDefinition): PlanScenarioState;
export function startScenario(definition: PreparationScenarioDefinition): PreparationScenarioState;
export function startScenario(definition: RouteScenarioDefinition): RouteScenarioState;
export function startScenario(definition: ScenarioDefinition): ScenarioState;
export function startScenario(definition: ScenarioDefinition): ScenarioState {
  const identity = { scenarioId: definition.id, definitionDigest: rpgScenarioDigest(definition) };
  if ('kind' in definition && definition.kind === 'team')
    return startTeamScenario(definition, identity);
  if ('kind' in definition && definition.kind === 'plan')
    return startPlanScenario(definition, identity);
  if ('kind' in definition && definition.kind === 'route')
    return startRouteScenario(definition, identity);
  if ('kind' in definition && definition.kind === 'preparation')
    return startPreparationScenario(definition, identity);
  if ('kind' in definition)
    return {
      ...identity,
      kind: 'timeline',
      phase: 'investigating',
      confirmed: [],
      answers: [],
      submitted: [],
    };
  return {
    ...identity,
    phase: 'initial',
    lines: [],
    changes: [],
  };
}

export function scenarioSelectionTotal(
  definition: MenuScenarioDefinition,
  lines: readonly ScenarioLine[],
) {
  return lines.reduce(
    (total, line) =>
      total + (definition.menu.find(({ id }) => id === line.itemId)?.price ?? 0) * line.quantity,
    0,
  );
}

export function formatScenarioAmount(definition: MenuScenarioDefinition, value: number) {
  return `${definition.currency} ${value.toLocaleString('en-US')}`;
}

type ScenarioLocale = 'en' | 'es';
function formatJoin(labels: readonly string[], locale: ScenarioLocale) {
  if (labels.length < 2) return labels[0] ?? '';
  const conjunction = locale === 'en' ? ' and ' : ' y ';
  return labels.slice(0, -1).join(', ') + conjunction + labels.at(-1);
}

function formatItemLine(item: ScenarioItem, line: ScenarioLine, locale: ScenarioLocale) {
  let label = item.label[locale];
  if (line.modifiers?.length) {
    const labelFor = (id: string) =>
      item.modifiers?.find((entry) => entry.id === id)?.label[locale] ?? id;
    const removals = line.modifiers.filter(({ operation }) => operation === 'without');
    const removed = new Set(removals.map(({ ingredientId }) => ingredientId));
    const additions = line.modifiers.flatMap(({ operation, ingredientId }) =>
      operation === 'with' && !item.ingredients.includes(ingredientId) ? [ingredientId] : [],
    );
    const base = item.baseLabel?.[locale];
    const includes = [
      ...(base ? item.ingredients.filter((id) => !removed.has(id)) : []),
      ...additions,
    ];
    label = base ?? label;
    if (includes.length)
      label += (locale === 'en' ? ' with ' : ' con ') + formatJoin(includes.map(labelFor), locale);
    if (removals.length)
      label +=
        (locale === 'en' ? ' without ' : ' sin ') +
        formatJoin(
          removals.map(({ ingredientId }) => labelFor(ingredientId)),
          locale,
        );
  }
  label = label.charAt(0).toLowerCase() + label.slice(1);
  const unit = item.units?.find(({ id }) => id === line.unit);
  if (unit) {
    if (line.quantity > 1)
      return locale === 'en'
        ? `${line.quantity} ${unit.pluralEn} of ${label}`
        : `${line.quantity} ${unit.pluralEs} de ${label}`;
    const article = locale === 'en' ? (/^[aeiou]/i.test(unit.en) ? 'an' : 'a') : '1';
    return locale === 'en'
      ? `${article} ${unit.en} of ${label}`
      : `${article} ${unit.es} de ${label}`;
  }
  if (line.quantity === 1) return label;
  if (item.pluralLabel && !line.modifiers?.length)
    return `${line.quantity} ${item.pluralLabel[locale]}`;
  return locale === 'en'
    ? `${line.quantity} portions of ${label}`
    : `${line.quantity} porciones de ${label}`;
}

function selectionLabels(
  definition: MenuScenarioDefinition,
  state: Pick<MenuScenarioState, 'lines'>,
  locale: ScenarioLocale = 'en',
) {
  return state.lines.flatMap((line) => {
    const item = definition.menu.find(({ id }) => id === line.itemId);
    if (!item) return [];
    const party = definition.participants.find(({ id }) => id === line.participantId);
    const group = definition.groups.find(({ id }) => id === item.group);
    const recipient =
      party && group && line.participantId !== group.participantIds[0]
        ? (locale === 'en' ? ' for ' : ' para ') + party.name
        : '';
    return [formatItemLine(item, line, locale) + recipient];
  });
}

export function formatScenarioSelection(
  definition: MenuScenarioDefinition,
  state: Pick<MenuScenarioState, 'lines'>,
  locale: ScenarioLocale = 'en',
) {
  return formatJoin(selectionLabels(definition, state, locale), locale);
}

type SelectionCheck =
  { allowed: true; lines: ScenarioLine[] } | { allowed: false; feedbackEs: string };

function selectionProblem(feedbackEs: string): SelectionCheck {
  return { allowed: false, feedbackEs };
}

type MenuGroup = MenuScenarioDefinition['groups'][number];

function ingredientRequirementsMet(group: MenuGroup, ingredients: ReadonlySet<string>) {
  return (
    !group.requiredIngredientIds?.some((id) => !ingredients.has(id)) &&
    !group.forbiddenIngredientIds?.some((id) => ingredients.has(id))
  );
}

function applyIngredientChange(
  ingredients: Set<string>,
  { ingredientId, operation }: Modifiers[number],
) {
  if (operation === 'with') ingredients.add(ingredientId);
  else ingredients.delete(ingredientId);
}

function validateSelection(
  definition: MenuScenarioDefinition,
  lines: readonly ScenarioLine[],
): SelectionCheck {
  if (lines.length > maximumScenarioLines)
    return selectionProblem('Elige menos opciones para este turno.');
  const accepted: ScenarioLine[] = [];
  const items = new Set<string>();
  for (const line of lines) {
    const item = definition.menu.find(({ id }) => id === line.itemId);
    if (!item)
      return selectionProblem('Ese producto no está en la lista. Revisa las opciones disponibles.');
    const group = definition.groups.find(({ id }) => id === item.group);
    if (!group?.allowedItemIds.includes(item.id))
      return selectionProblem(
        'Esa opción no cumple lo que necesita el grupo. Revisa los requisitos.',
      );
    const participantId = line.participantId ?? group.participantIds[0];
    if (participantId && !group.participantIds.includes(participantId))
      return selectionProblem('Revisa para quién es cada opción.');
    if (line.unit && !item.units?.some(({ id }) => id === line.unit))
      return selectionProblem('Esa presentación no está disponible para este producto.');
    const itemRecipient = `${item.id}:${participantId ?? ''}`;
    if (items.has(itemRecipient))
      return selectionProblem('Indica una sola cantidad por opción para cada persona.');
    items.add(itemRecipient);

    const ingredients = new Set(item.ingredients);
    const changed = new Set<string>();
    for (const change of line.modifiers ?? []) {
      const { ingredientId } = change;
      if (changed.has(ingredientId) || !item.modifiers?.some(({ id }) => id === ingredientId))
        return selectionProblem('Revisa qué ingrediente se puede añadir o quitar.');
      changed.add(ingredientId);
      applyIngredientChange(ingredients, change);
    }
    if (!ingredientRequirementsMet(group, ingredients))
      return selectionProblem(
        'La preparación no cumple los requisitos. Comprueba los ingredientes.',
      );
    accepted.push({
      itemId: line.itemId,
      quantity: line.quantity,
      ...(line.unit && { unit: line.unit }),
      ...(participantId && { participantId }),
      ...(line.modifiers?.length && { modifiers: line.modifiers }),
    });
  }

  for (const group of definition.groups) {
    const relevant = accepted.filter(({ itemId }) => group.allowedItemIds.includes(itemId));
    const count = relevant.reduce((sum, { quantity }) => sum + quantity, 0);
    if (
      (group.required || relevant.length > 0) &&
      (count < group.quantity.min ||
        count > group.quantity.max ||
        relevant.some(({ quantity }) => quantity < 1))
    )
      return selectionProblem(
        'La cantidad no coincide con lo que necesitan. Revisa el número de cada opción.',
      );
  }
  if (
    definition.budget !== undefined &&
    scenarioSelectionTotal(definition, accepted) > definition.budget
  )
    return selectionProblem('El total supera el presupuesto. Consulta los precios de la lista.');
  return { allowed: true, lines: accepted };
}

export type ScenarioEvaluation<State = ScenarioState> = {
  verdict: ScenarioVerdict;
  state?: State;
  reply?: ScenarioReply;
};

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const recapQuestion = 'Is that right?';
const menuLines = {
  menu: { en: 'Here is the menu.', es: 'Aquí está el menú.' },
  confirm: { en: 'All right.', es: 'De acuerdo.' },
  finish: { en: 'Thank you.', es: 'Gracias.' },
};
const billLine = (label: string) => `Your total is ${label}.`;

function orderRecap(definition: MenuScenarioDefinition, state: MenuScenarioState): ScenarioReply {
  const en = formatScenarioSelection(definition, state, 'en');
  const es = formatScenarioSelection(definition, state, 'es');
  return {
    speaker: definition.speaker,
    line: { en: `${capitalize(en)}. ${recapQuestion}`, es: `${capitalize(es)}. ¿Está bien así?` },
  };
}

const recapItem = (label: string, last = false) => `${last ? `And ${label}` : capitalize(label)}.`;

export function menuReplyAudio(
  definition: ScenarioDefinition | undefined,
  state: ScenarioState | undefined,
  turn: ScenarioTurn | undefined,
  reply: string,
) {
  if (
    definition &&
    !('kind' in definition) &&
    state &&
    !('kind' in state) &&
    (turn?.action === 'request' || turn?.action === 'replace') &&
    reply === orderRecap(definition, state).line.en
  ) {
    const labels = selectionLabels(definition, state);
    return [
      ...labels.map((label, i) => recapItem(label, i > 0 && i === labels.length - 1)),
      recapQuestion,
    ];
  }
  return [reply];
}

type Modifiers = NonNullable<ScenarioLine['modifiers']>;
function modifierVariants(ids: readonly string[]): Modifiers[] {
  return [
    [],
    ...ids.flatMap((ingredientId) => {
      const remaining = modifierVariants(ids.filter((other) => other !== ingredientId));
      return (['with', 'without'] as const).flatMap((operation) =>
        remaining.map((rest) => [{ ingredientId, operation }, ...rest]),
      );
    }),
  ];
}

export function menuScenarioPhrases(definition: MenuScenarioDefinition) {
  const phrases = new Set([recapQuestion, ...Object.values(menuLines).map(({ en }) => en)]);
  let totals = new Set([0]);
  for (const group of definition.groups) {
    const items = definition.menu.filter(({ id }) => group.allowedItemIds.includes(id));
    const preparations = items.map((item) => ({
      item,
      variants: modifierVariants(item.modifiers?.map(({ id }) => id) ?? []).filter((changes) => {
        const ingredients = new Set(item.ingredients);
        for (const change of changes) applyIngredientChange(ingredients, change);
        return ingredientRequirementsMet(group, ingredients);
      }),
    }));
    let quantityTotals = new Set([0]);
    const groupTotals = new Set(group.required ? [] : [0]);
    for (let quantity = 1; quantity <= group.quantity.max; quantity++) {
      quantityTotals = new Set(
        [...quantityTotals].flatMap((total) => items.map(({ price }) => total + price)),
      );
      if (quantity >= group.quantity.min)
        for (const total of quantityTotals) groupTotals.add(total);
      for (const { item, variants } of preparations)
        for (const unit of [undefined, ...(item.units ?? []).map(({ id }) => id)])
          for (const participantId of group.participantIds.length
            ? group.participantIds
            : [undefined])
            for (const modifiers of variants) {
              const [label] = selectionLabels(definition, {
                lines: [{ itemId: item.id, quantity, unit, participantId, modifiers }],
              });
              phrases.add(recapItem(label));
              phrases.add(recapItem(label, true));
            }
    }
    totals = new Set(
      [...totals].flatMap((total) => [...groupTotals].map((amount) => total + amount)),
    );
  }
  for (const total of totals)
    if (definition.budget === undefined || total <= definition.budget)
      phrases.add(billLine(formatScenarioAmount(definition, total)));
  return [...phrases];
}

function errorTargets(turn: MenuScenarioTurn, error: LearningError, form?: ScenarioForm) {
  const groups = turn.formTargets ?? [];
  const shared = new Set(
    groups.length > 1
      ? groups[0].targets
          .map(unifiedMasteryKey)
          .filter((key) =>
            groups.every(({ targets }) =>
              targets.some((entry) => unifiedMasteryKey(entry) === key),
            ),
          )
      : [],
  );
  if (error === 'replacement_form')
    return groups[0]?.targets.filter((target) => shared.has(unifiedMasteryKey(target))) ?? [];
  if (error !== 'request_form' || !form) return [];
  const targets = groups.find((entry) => entry.form === form)?.targets ?? [];
  return turn.action === 'replace'
    ? targets.filter((target) => !shared.has(unifiedMasteryKey(target)))
    : targets;
}

function evaluateMenuTurn(
  definition: MenuScenarioDefinition,
  state: MenuScenarioState,
  turn: MenuScenarioTurn,
  input: string | undefined,
): ScenarioEvaluation<MenuScenarioState> {
  const parsed = parseScenarioLanguage(definition, turn.action, input);
  const reject = (
    outcome: Exclude<AnswerOutcome, 'target' | 'communication_only'>,
    feedbackEs?: string,
    error?: LearningError,
    form?: ScenarioForm,
  ): ScenarioEvaluation<MenuScenarioState> => {
    const defaults = {
      context_mismatch: 'Revisa lo que se necesita en este momento de la conversación.',
      incorrect: 'Revisa la forma de tu respuesta y vuelve a intentarlo.',
      ungradable: 'Escribe una petición más concreta con las palabras de esta actividad.',
    };
    return {
      verdict: {
        outcome,
        feedbackEs: turn.feedback?.[outcome] ?? feedbackEs ?? defaults[outcome],
        ...(error && { error, targets: errorTargets(turn, error, form) }),
      },
    };
  };
  if (parsed.kind !== 'parsed') return reject(parsed.kind, undefined, parsed.error, parsed.form);

  const { speaker } = definition;
  let next: MenuScenarioState;
  let reply: ScenarioReply;
  switch (turn.action) {
    case 'menu':
      if (state.phase !== 'initial') return reject('context_mismatch');
      next = { ...state, phase: 'menu' };
      reply = { speaker, line: menuLines.menu };
      break;
    case 'request': {
      if (state.phase !== 'menu' || !parsed.lines?.length) return reject('context_mismatch');
      const checked = validateSelection(definition, parsed.lines);
      if (!checked.allowed) return reject('context_mismatch', checked.feedbackEs);
      next = { ...state, phase: 'selected', lines: checked.lines };
      reply = orderRecap(definition, next);
      break;
    }
    case 'replace': {
      if (
        !['selected', 'confirmed'].includes(state.phase) ||
        parsed.lines?.length !== 1 ||
        !parsed.replacement ||
        state.changes.length >= 20
      )
        return reject('context_mismatch');
      const { replacement: old } = parsed;
      const [requested] = parsed.lines;
      const recipient = old.participantId ?? requested.participantId;
      const matches = state.lines.filter(
        (line) =>
          line.itemId === old.itemId &&
          (!recipient || recipient === line.participantId) &&
          (!old.unit || old.unit === line.unit) &&
          (!old.quantitySpecified || old.quantity === line.quantity) &&
          (old.modifiers ?? []).every(({ ingredientId, operation }) =>
            line.modifiers?.some(
              (modifier) =>
                modifier.ingredientId === ingredientId && modifier.operation === operation,
            ),
          ),
      );
      if (matches.length > 1)
        return reject('context_mismatch', 'Indica para quién es la opción que quieres cambiar.');
      const [candidate] = matches;
      if (!candidate)
        return reject('context_mismatch', 'Indica cuál opción de tu selección quieres cambiar.');
      const oldGroup = definition.menu.find(({ id }) => id === candidate.itemId)?.group;
      const newItem = definition.menu.find(({ id }) => id === requested.itemId);
      if (!oldGroup || !newItem || oldGroup !== newItem.group)
        return reject('context_mismatch', 'Elige un reemplazo del mismo tipo en la lista.');
      if (requested.participantId && requested.participantId !== candidate.participantId)
        return reject('context_mismatch', 'El cambio debe ser para la misma persona.');
      const updated = {
        ...requested,
        participantId: candidate.participantId,
        quantity: requested.quantitySpecified ? requested.quantity : candidate.quantity,
        unit: requested.unit ?? (newItem.id === candidate.itemId ? candidate.unit : undefined),
      };
      const position = state.lines.indexOf(candidate);
      const checked = validateSelection(
        definition,
        state.lines.map((line, index) => (index === position ? updated : line)),
      );
      if (!checked.allowed) return reject('context_mismatch', checked.feedbackEs);
      const after = checked.lines[position];
      if (canonicalStringify(candidate) === canonicalStringify(after))
        return reject(
          'context_mismatch',
          'La selección queda igual. Indica el cambio que quieres hacer.',
        );
      next = {
        ...state,
        phase: 'selected',
        lines: checked.lines,
        changes: [...state.changes, { before: candidate, after }],
      };
      reply = orderRecap(definition, next);
      break;
    }
    case 'confirm':
      if (state.phase !== 'selected') return reject('context_mismatch');
      next = { ...state, phase: 'confirmed' };
      reply = { speaker, line: menuLines.confirm };
      break;
    case 'finish':
      if (state.phase !== 'confirmed') return reject('context_mismatch');
      next = { ...state, phase: 'closed' };
      reply = { speaker, line: menuLines.finish };
      break;
    case 'bill': {
      if (state.phase !== 'closed') return reject('context_mismatch');
      const total = scenarioSelectionTotal(definition, state.lines);
      const label = formatScenarioAmount(definition, total);
      next = { ...state, phase: 'complete', total };
      reply = { speaker, line: { en: billLine(label), es: `El total es ${label}.` } };
      break;
    }
  }
  const outcome = turn.targetForms.includes(parsed.form) ? 'target' : 'communication_only';
  return {
    verdict: {
      outcome,
      targets: turn.formTargets?.find(({ form }) => form === parsed.form)?.targets ?? [],
      ...(turn.feedback?.[outcome] && { feedbackEs: turn.feedback[outcome] }),
    },
    state: next,
    reply,
  };
}

export function evaluateScenarioTurn(
  definition: MenuScenarioDefinition,
  state: MenuScenarioState,
  turn: MenuScenarioTurn,
  input: string | undefined,
): ScenarioEvaluation<MenuScenarioState>;
export function evaluateScenarioTurn(
  definition: ScenarioDefinition,
  state: ScenarioState,
  turn: ScenarioTurn,
  input: string | undefined,
  personId?: string,
): ScenarioEvaluation;
export function evaluateScenarioTurn(
  definition: ScenarioDefinition,
  state: ScenarioState,
  turn: ScenarioTurn,
  input: string | undefined,
  personId?: string,
): ScenarioEvaluation {
  if (
    state.scenarioId !== definition.id ||
    state.definitionDigest !== rpgScenarioDigest(definition)
  )
    return {
      verdict: {
        outcome: 'context_mismatch',
        feedbackEs: 'Vuelve a abrir la actividad para recuperar su contexto.',
      },
    };
  if (
    'kind' in definition &&
    definition.kind === 'team' &&
    'kind' in state &&
    state.kind === 'team' &&
    turn.action === 'team'
  )
    return evaluateTeamTurn(definition, state, turn, input, personId);
  if (
    'kind' in definition &&
    definition.kind === 'timeline' &&
    'kind' in state &&
    state.kind === 'timeline' &&
    'focusEventIds' in turn
  )
    return evaluateEventTurn(definition, state, turn, input, personId);
  if (
    'kind' in definition &&
    definition.kind === 'plan' &&
    'kind' in state &&
    state.kind === 'plan' &&
    turn.action === 'plan'
  )
    return evaluatePlanTurn(definition, state, turn, input, personId);
  if (
    'kind' in definition &&
    definition.kind === 'preparation' &&
    'kind' in state &&
    state.kind === 'preparation' &&
    turn.action === 'preparation'
  )
    return evaluatePreparationTurn(definition, state, turn, input, personId);
  if (
    'kind' in definition &&
    definition.kind === 'route' &&
    'kind' in state &&
    state.kind === 'route' &&
    turn.action === 'route'
  )
    return evaluateRouteTurn(definition, state, turn, input, personId);
  if (
    !('kind' in definition) &&
    !('kind' in state) &&
    !('focusEventIds' in turn) &&
    turn.action !== 'team' &&
    turn.action !== 'plan' &&
    turn.action !== 'preparation' &&
    turn.action !== 'route'
  )
    return evaluateMenuTurn(definition, state, turn, input);
  return { verdict: { outcome: 'ungradable' } };
}
