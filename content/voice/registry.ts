import registry from './profiles.v1.json';

export type VoiceProfile = (typeof registry.profiles)[keyof typeof registry.profiles];

export const voicePreviews = [
  {
    label: 'Escuchar a Sam',
    phrase: 'Hi! My name is Sam.',
    characterId: 'sam',
    purpose: 'story-dialogue',
  },
  {
    label: 'Escuchar a Luz',
    phrase: 'Hello! I’m Luz. Welcome!',
    characterId: 'luz',
    purpose: 'story-dialogue',
  },
  {
    label: 'Escuchar la narración',
    phrase: 'hello',
    characterId: 'narrator',
    purpose: 'vocabulary',
  },
] as const;

const characters: Readonly<Record<string, { profileIds: string[]; aliases: string[] }>> =
  registry.characters;
const profiles: Readonly<Record<string, VoiceProfile>> = registry.profiles;

const slug = (value: string) =>
  value
    .trim()
    .normalize('NFD')
    .replace(/\p{Mark}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export function getVoiceCharacterId(chapterId: string, speaker: string): string {
  if (chapterId === 'toronto' && speaker === 'Personal de la tienda') return 'narrator';
  if (Object.hasOwn(characters, speaker)) return speaker;
  const localId = slug(speaker);
  const prefix = `${chapterId}.`;
  const scopedId = `${prefix}${localId}`;
  if (Object.hasOwn(characters, scopedId)) return scopedId;
  const aliases = Object.entries(characters).find(
    ([characterId, character]) =>
      characterId.startsWith(prefix) && character.aliases.some((alias) => slug(alias) === localId),
  );
  return aliases?.[0] ?? (Object.hasOwn(characters, localId) ? localId : scopedId);
}

export function getVoiceProfile(characterId: string, accent?: string): VoiceProfile | undefined {
  if (!Object.hasOwn(characters, characterId)) return undefined;
  return characters[characterId].profileIds
    .map((id) => profiles[id])
    .find((profile) => !accent || profile.accent === accent);
}
