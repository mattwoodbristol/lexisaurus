import { describe, it, expect } from 'vitest';
import { safeToReload } from '../src/core/reload';

describe('reloading into a new version', () => {
  it('waits while something is under way', () => {
    for (const h of ['#/review', '#/themes/3', '#/lesson/12', '#/chat/4', '#/listen/2', '#/level-check', '#/sort-words', '#/review/grammar/5'])
      expect(safeToReload(h), h).toBe(false);
  });
  it('reloads on home and the lists', () => {
    for (const h of ['', '#/', '#/lessons', '#/themes', '#/settings']) expect(safeToReload(h), h).toBe(true);
  });
});
