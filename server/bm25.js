function tokenize(value) {
  const normalized = String(value ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '');
  const identifiers = normalized.match(/[\p{L}\p{N}_$#.]+/gu) ?? [];
  return identifiers.flatMap(identifier => {
    const separated = identifier.replace(/([a-z\p{N}])([A-Z])/gu, '$1 $2')
      .replace(/([A-Z])([A-Z][a-z])/gu, '$1 $2').replace(/[.$#]+/g, ' ');
    return [identifier.toLocaleLowerCase('pl'), ...(separated.match(/[\p{L}\p{N}_]+/gu) ?? []).map(term => term.toLocaleLowerCase('pl'))];
  });
}

// Same BM25 parameters and title boost as Java Lab. Build once at module load.
export function createBM25Search(documents) {
  const indexed = documents.map(doc => {
    const tokens = tokenize(`${doc.title}\n${doc.excerpt}`);
    const frequencies = new Map();
    for (const token of tokens) frequencies.set(token, (frequencies.get(token) ?? 0) + 1);
    return { doc, frequencies, length: tokens.length, titleTerms: new Set(tokenize(doc.title)) };
  });
  const documentFrequency = new Map();
  for (const entry of indexed) for (const term of entry.frequencies.keys()) documentFrequency.set(term, (documentFrequency.get(term) ?? 0) + 1);
  const averageLength = indexed.reduce((sum, entry) => sum + entry.length, 0) / Math.max(1, indexed.length);
  return (query, limit = 6) => {
    const terms = [...new Set(tokenize(query))];
    if (!terms.length) return [];
    const k1 = 1.2, b = 0.75;
    return indexed.map(entry => {
      let score = 0;
      for (const term of terms) {
        const frequency = entry.frequencies.get(term) ?? 0;
        if (!frequency) continue;
        const df = documentFrequency.get(term) ?? 0;
        const idf = Math.log(1 + (indexed.length - df + 0.5) / (df + 0.5));
        const normalizedFrequency = frequency * (k1 + 1) / (frequency + k1 * (1 - b + b * entry.length / Math.max(1, averageLength)));
        score += idf * normalizedFrequency * (entry.titleTerms.has(term) ? 1.5 : 1);
      }
      return { doc: entry.doc, score };
    }).filter(entry => entry.score > 0).sort((a, b) => b.score - a.score)
      .slice(0, Math.max(1, Math.min(8, Number(limit) || 6)))
      .map(({ doc, score }) => ({ ...doc, score: Math.round(score * 1000) / 1000 }));
  };
}
