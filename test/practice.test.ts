import { describe, it, expect } from 'vitest';
import { isPractice } from '../src/worker/session';

describe('practice that keeps the streak going', () => {
  it('counts answers, chat messages, lesson steps, listening and themes', () => {
    for (const p of [
      '/api/review/123',
      '/api/chat/conversations/4/messages',
      '/api/lessons/7/progress',
      '/api/lessons/grade',
      '/api/listening/2/result',
      '/api/themes/3/result',
      '/api/themes/3/days/2/done',
      '/api/assessment/sort',
      '/api/words/learn',
    ])
      expect(isPractice('POST', p), p).toBe(true);
  });
  it('does not count writing ahead, settings or reading', () => {
    expect(isPractice('POST', '/api/review/prepare')).toBe(false);
    expect(isPractice('POST', '/api/lessons/generate')).toBe(false);
    expect(isPractice('POST', '/api/themes/3/days/2')).toBe(false);
    expect(isPractice('PUT', '/api/themes/3/daily')).toBe(false);
    expect(isPractice('POST', '/api/lessons/7/undone')).toBe(false);
    expect(isPractice('POST', '/api/settings')).toBe(false);
    expect(isPractice('GET', '/api/review/next')).toBe(false);
  });
});
