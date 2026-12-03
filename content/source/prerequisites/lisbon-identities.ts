export const lisbonCardWords = {
  inside: { id: 'published.chile.card-1.word-1', senseEs: 'dentro' },
  'until six': { id: 'published.chile.card-1.word-2', senseEs: 'hasta las seis' },
  'text the group': { id: 'published.chile.card-1.word-3', senseEs: 'mandar un mensaje al grupo' },
  library: { id: 'published.chile.card-1.word-4', senseEs: 'biblioteca' },
} as const;

export const lisbonLexemes = {
  waterfront: 'lex.scheduling.by-the-waterfront',
  forecast: 'lex.scheduling.forecast',
  tram: 'lex.scheduling.tram',
} as const;

export const lisbonRevision20Words: Readonly<Record<string, { form: string; id: string }>> = {
  'published.chile.card-1.word-1': { form: 'by the waterfront', id: lisbonLexemes.waterfront },
  'published.chile.card-1.word-2': { form: 'forecast', id: lisbonLexemes.forecast },
  'published.chile.card-1.word-3': { form: 'until six', id: lisbonCardWords['until six'].id },
  'published.chile.card-1.word-4': { form: 'inside', id: lisbonCardWords.inside.id },
  'published.chile.card-1.word-5': {
    form: 'text the group',
    id: lisbonCardWords['text the group'].id,
  },
  'published.chile.card-1.word-6': { form: 'library', id: lisbonCardWords.library.id },
  'published.chile.card-1.word-7': { form: 'tram', id: lisbonLexemes.tram },
};
