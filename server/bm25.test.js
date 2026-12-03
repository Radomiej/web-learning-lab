// @vitest-environment node
import { expect, it } from 'vitest';
import { createBM25Search } from './bm25.js';
import { searchGameLabDocs } from './tutorDocs.js';

it('ranks a rare API identifier above common words and penalizes unrelated padding', () => {
  const search = createBM25Search([
    { title: 'Target', excerpt: 'Camera2D kamera gra świat' },
    { title: 'Padding', excerpt: 'Camera2D kamera gra świat ' + 'niepowiązane '.repeat(400) },
    ...Array.from({ length: 10 }, (_, i) => ({ title: `Common ${i}`, excerpt: 'kamera gra świat' })),
  ]);
  expect(search('Camera2D kamera gra świat')[0].title).toBe('Target');
  expect(search('Camera2D')[0].title).toBe('Target');
});

it('supports dotted API names, camel case, Polish accents and bounded results', () => {
  const search = createBM25Search([{ title: 'Input.getMouseButtonDown', excerpt: 'Wciśnięcie myszy' }]);
  expect(search('mouse button down')[0].title).toBe('Input.getMouseButtonDown');
  expect(search('wcisniecie')[0].excerpt).toBe('Wciśnięcie myszy');
  expect(search('')).toEqual([]);
  expect(search('qzxnonexistent')).toEqual([]);
  expect(search('Input', 999)).toHaveLength(1);
});

it('returns actual SDK signatures and complete stored examples', () => {
  const platformer = searchGameLabDocs('PlatformerCharacterController2D jump isGrounded');
  expect(platformer.slice(0, 3).some(doc => doc.title.includes('PlatformerCharacterController2D'))).toBe(true);
  expect(platformer.some(doc => doc.excerpt.includes('jump'))).toBe(true);
  expect(searchGameLabDocs('Lightning2D setPoints')[0].excerpt).toContain('Lightning2D');
  expect(searchGameLabDocs('Camera2D', 999).length).toBeLessThanOrEqual(8);
});
