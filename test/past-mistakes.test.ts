import { describe, it, expect } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync } from 'node:fs';
import { pastMistakes } from '../src/worker/review';

/** Just enough of D1 for one query: prepare → bind → all. */
function d1(db: DatabaseSync): D1Database {
  return {
    prepare: (sql: string) => ({
      bind: (...args: unknown[]) => ({
        all: async () => ({ results: db.prepare(sql).all(...(args as never[])) }),
      }),
    }),
  } as unknown as D1Database;
}

describe('mistakes the learner flagged, for the writers', () => {
  const db = new DatabaseSync(':memory:');
  db.exec('CREATE TABLE lessons (id INTEGER PRIMARY KEY)');
  db.exec(readFileSync('migrations/0026_page_queries.sql', 'utf8'));
  const add = (lang: string, wrong: number, note: string, explanation: string) =>
    db.prepare('INSERT INTO page_queries(lang, screen, note, page_text, content_wrong, explanation) VALUES (?, ?, ?, ?, ?, ?)').run(lang, 'review', note, '', wrong, explanation);
  add('it', 1, 'dietro della casa is wrong', 'Standard Italian is dietro la casa.');
  add('it', 0, 'this looks odd', 'It is right.');
  add('es', 1, 'wrong gender', 'el agua takes el.');

  it('lists confirmed mistakes in the language only', async () => {
    const note = await pastMistakes(d1(db), 'it');
    expect(note).toContain('dietro la casa');
    expect(note).not.toContain('It is right');
    expect(note).not.toContain('el agua');
  });
  it('is empty with none, or no table', async () => {
    expect(await pastMistakes(d1(db), 'fr')).toBe('');
    expect(await pastMistakes(d1(new DatabaseSync(':memory:')), 'it')).toBe('');
  });
});
