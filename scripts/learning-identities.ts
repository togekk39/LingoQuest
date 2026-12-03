import type { RpgFormalDefinition } from '@lingoquest/course-pack';
import type { PrerequisiteReference } from '../packages/course-pack/src/prerequisites';
import { canonicalLearningId } from '../packages/offline-engine/src/learning-registry';

type Identity = Pick<RpgFormalDefinition, 'id' | 'kind' | 'forms' | 'labelEs'>;
const normalize = (text: string) =>
  text.normalize('NFC').toLowerCase().replace(/[’‘]/g, "'").trim();

export function inspectLearningIdentityClaims(
  definitions: Iterable<Identity>,
  claims: Iterable<PrerequisiteReference>,
) {
  const known = new Map<string, Identity>();
  const issues = new Set<string>();
  for (const entry of definitions) {
    const id = canonicalLearningId(entry.id);
    const knownEntry = known.get(id);
    if (!knownEntry) {
      known.set(id, entry);
      continue;
    }
    const forms = (identity: Identity) =>
      [...new Set(identity.forms.map(normalize))].sort().join(' | ');
    if (
      knownEntry.kind !== entry.kind ||
      forms(knownEntry) !== forms(entry) ||
      normalize(knownEntry.labelEs) !== normalize(entry.labelEs)
    ) {
      const conflict = [knownEntry, entry]
        .map((identity) => `${identity.kind} [${forms(identity)}] (${identity.labelEs})`)
        .sort()
        .join(' / ');
      issues.add(`${id}: ${conflict}`);
    }
  }
  for (const claim of claims) {
    const id = canonicalLearningId(claim.id);
    const entry = known.get(id);
    if (!entry) issues.add(`${id}: no canonical definition`);
    else if (claim.form && !entry.forms.some((form) => normalize(form) === normalize(claim.form!)))
      issues.add(`${id}: "${claim.form}" is not a registered form (${entry.forms.join(' | ')})`);
  }
  return [...issues].sort();
}
