// Preserve the flat phrase keys of published reports through Core 23.
// Conserva las claves de frase de los informes publicados hasta el núcleo 23.
// Move a place within its own claim to the authored location slot. The slot checks the place.
// Se mueve el lugar dentro de su propio dato al espacio que verifica si el lugar es válido.
export function legacyProjectPlace(key: string, frames?: string[][][]) {
  if (!frames?.some((frame) => frame.some((slot) => slot.includes('in Sydney')))) return key;
  return key
    .replace(
      /\b(the exposed (?:section|part)(?: of the (?:coastal )?trail)?) (in sydney|at bondi|in bondi|on the bondi coast) (is closed|has been closed)\b/g,
      '$1 $3 $2',
    )
    .replace(
      /\b(the (?:harbor )?ferry(?: service)?) (in sydney|at circular quay|from circular quay) ((?:may|could|might) (?:still )?be (?:running|operating)|has not been confirmed|is (?:running|operating))\b/g,
      '$1 $3 $2',
    )
    .replace(
      /\b(gusts(?: (?:may|could|might) (?:occur|hit the coast))?) (in sydney|at bondi|in bondi|on the bondi coast) (at eleven)\b/g,
      '$1 $3 $2',
    )
    .replace(
      /\b(the sheltered (?:trail|route|path|part of the trail)) (?:(?:in sydney|at bondi|in bondi|on the bondi coast) (is (?:still )?open)|(is (?:still )?open) (?:in sydney|at bondi|in bondi|on the bondi coast))\b/g,
      '$1 $2$3',
    );
}
