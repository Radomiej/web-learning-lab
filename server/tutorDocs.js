import { createBM25Search } from './bm25.js';
import { readFileSync } from 'node:fs';
import { gameGenreGuides } from '../src/data/gameGenreGuides.js';
import { gameLabApi, gameLabMemberDocs } from '../src/data/gameLabApi.js';

function markdownChunks(section, maxChars = 1600) {
  const chunks = [];
  let chunk = '', block = '', fence = null;
  const flushBlock = () => {
    if (chunk && chunk.length + block.length > maxChars) { chunks.push(chunk.trim()); chunk = ''; }
    chunk += block; block = '';
  };
  for (const line of section.split(/\r?\n/)) {
    const marker = /^\s{0,3}(`{3,}|~{3,})/.exec(line)?.[1];
    if (marker && !fence) fence = marker;
    else if (marker && fence && marker[0] === fence[0] && marker.length >= fence.length && /^\s{0,3}(?:`{3,}|~{3,})\s*$/.test(line)) fence = null;
    block += `${line}\n`;
    if (!line.trim() && !fence) flushBlock();
  }
  flushBlock();
  if (chunk.trim()) chunks.push(chunk.trim());
  return chunks.filter(Boolean);
}

const documents = gameLabApi.map(entry => ({
  source: 'src/data/gameLabApi.js', title: `${entry.name} · ${entry.category}`,
  excerpt: `${entry.signature}\n${entry.description}${entry.example ? `\nPrzykład:\n${entry.example}` : ''}`,
}));
for (const [name, description] of Object.entries(gameLabMemberDocs)) {
  documents.push({ source: 'src/data/gameLabApi.js', title: name, excerpt: `${name}\n${description}` });
}
for (const source of ['shared/lab-game-v2/SKILLS.md', 'shared/lab-game-v2/MOTION.md', 'shared/lab-game-v2/EFFECTS.md', 'shared/lab-game-v2/UI.md', 'docs/game-genres.md', 'shared/lab-game-v2/API.md', 'shared/lab-game-v2/INPUT.md', 'shared/lab-game-v2/AUDIO.md']) {
  const markdown = readFileSync(new URL(`../${source}`, import.meta.url), 'utf8');
  // Bound prose chunks without splitting a fenced code example.
  for (const section of markdown.split(/(?=^#{1,6} )/m)) {
    const title = section.split(/\r?\n/)[0];
    markdownChunks(section).forEach((excerpt, index) => documents.push({ source, title: index ? `${title} (${index + 1})` : title, excerpt }));
  }
}
for (const guide of gameGenreGuides) {
  for (const step of guide.steps) documents.push({ source: 'src/data/gameGenreGuides.js', title: `${guide.title} · ${step.title}`, excerpt: `${guide.description}\n${step.text}\n${step.code ?? ''}\nEfekt: ${step.effect}` });
}
// Keep full excerpts (including examples) in the result delivered to the model.
export const searchGameLabDocs = createBM25Search(documents);
