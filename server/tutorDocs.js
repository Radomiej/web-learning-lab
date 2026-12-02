import { readFileSync } from 'node:fs';
import { gameGenreGuides } from '../src/data/gameGenreGuides.js';
import { gameLabApi, gameLabMemberDocs } from '../src/data/gameLabApi.js';

function terms(value) {
  return String(value ?? '').replace(/([a-z])([A-Z])/g, '$1 $2').normalize('NFD')
    .replace(/\p{Diacritic}/gu, '').toLocaleLowerCase('pl').match(/[\p{L}\p{N}_$]+/gu) ?? [];
}
const documents = gameLabApi.map(entry => ({
  source: 'src/data/gameLabApi.js', title: `${entry.name} · ${entry.category}`,
  excerpt: `${entry.signature}\n${entry.description}${entry.example ? `\nPrzykład:\n${entry.example}` : ''}`,
}));
for (const [name, description] of Object.entries(gameLabMemberDocs)) {
  documents.push({ source: 'src/data/gameLabApi.js', title: name, excerpt: `${name}\n${description}` });
}
for (const source of ['docs/game-genres.md', 'shared/lab-game-v2/API.md', 'shared/lab-game-v2/INPUT.md', 'shared/lab-game-v2/AUDIO.md']) {
  const markdown = readFileSync(new URL(`../${source}`, import.meta.url), 'utf8');
  // Paragraphs retain complete examples instead of cutting through a code fence.
  for (const section of markdown.split(/(?=^#{1,6} )/m)) {
    documents.push({ source, title: section.split('\n')[0], excerpt: section.trim() });
  }
}
for (const guide of gameGenreGuides) {
  for (const step of guide.steps) documents.push({ source: 'src/data/gameGenreGuides.js', title: `${guide.title} · ${step.title}`, excerpt: `${guide.description}\n${step.text}\n${step.code ?? ''}\nEfekt: ${step.effect}` });
}
const index = documents.map(doc => ({ ...doc, words: new Set(terms(`${doc.title} ${doc.excerpt}`)), titleWords: new Set(terms(doc.title)) }));
export function searchGameLabDocs(query, limit = 6) {
  const queryTerms = [...new Set(terms(query))];
  const exactQuery = String(query ?? '').trim().toLocaleLowerCase('pl');
  if (!queryTerms.length) return [];
  return index.map(doc => ({ doc, score: (doc.excerpt.toLocaleLowerCase('pl').includes(exactQuery) ? 6 : 0) + queryTerms.reduce((score, word) => score + (doc.words.has(word) ? (doc.titleWords.has(word) ? 3 : 1) : 0), 0) }))
    .filter(item => item.score > 0).sort((a, b) => b.score - a.score)
    .slice(0, Math.max(1, Math.min(8, Number(limit) || 6)))
    .map(({ doc, score }) => ({ source: doc.source, title: doc.title, excerpt: doc.excerpt, score }));
}
