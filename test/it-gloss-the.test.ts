import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { dropTheFromGloss, tidyItalianGloss } from '../src/core/words/gloss';

const cases: [lang: string, lemma: string, gloss: string, want: string][] = [
  ['it', 'la casa', 'the house; the home', 'house; home'],
  ['it', "l'albero", 'The tree', 'tree'],
  ['it', 'gli amici', 'the friends', 'friends'],
  ['it', 'la spesa', 'the shopping; to do the shopping', 'shopping; to do the shopping'],
  ['it', 'lo stesso', 'the same; the same one', 'the same; the same one'],
  ['it', 'il meglio', 'the best', 'the best'],
  ['it', 'il mattino ha l’oro in bocca', 'the early bird catches the worm', 'the early bird catches the worm'],
  ['it', 'la carta', 'the paper; the card on the table in the kitchen', 'paper; the card on the table in the kitchen'],
  ['it', 'casa', 'the house', 'the house'],
  ['it', 'il tema', 'theme; the topic', 'theme; topic'],
  ['zh', 'la x', 'the thing', 'the thing'],
];

describe('dropTheFromGloss', () => {
  it.each(cases.filter((c) => c[0] === 'it'))('%s %s', (_l, lemma, gloss, want) => {
    expect(dropTheFromGloss(lemma, gloss)).toBe(want);
  });
});

// Comma-separated glosses (the bulk of the frequency list) that migration 0038 missed.
const commaCases: [lemma: string, gloss: string, want: string][] = [
  ['il fatto', 'the fact, event, matter', 'fact, event, matter'],
  ['la natura', '(the) nature, essence, character', 'nature, essence, character'],
  ['la seconda', 'the second (gear in a car), second year (in school)', 'second (gear in a car), second year (in school)'],
  ["l'appalto", 'the contract (states obligation to supply products or services)', 'contract (states obligation to supply products or services)'],
  ['il resto', 'the rest, remainder, pl.: remains', 'rest, remainder, pl.: remains'],
  ['lo stesso', 'the same, identical', 'the same, identical'],
  ['la carta', 'paper, the card on the table in the kitchen', 'paper, the card on the table in the kitchen'],
];

describe('dropTheFromGloss with commas', () => {
  it.each(commaCases)('%s', (lemma, gloss, want) => {
    expect(dropTheFromGloss(lemma, gloss)).toBe(want);
  });
});

describe('migration 0038 matches dropTheFromGloss', () => {
  it('rewrites the same glosses', () => {
    const db = new DatabaseSync(':memory:');
    db.exec('CREATE TABLE words (id INTEGER PRIMARY KEY, lang TEXT, lemma TEXT, gloss TEXT)');
    const ins = db.prepare('INSERT INTO words(lang, lemma, gloss) VALUES (?, ?, ?)');
    for (const [lang, lemma, gloss] of cases) ins.run(lang, lemma, gloss);
    ins.run('it', 'il vuoto', null);
    db.exec(readFileSync('migrations/0038_it_gloss_no_the.sql', 'utf8'));
    const got = db.prepare('SELECT gloss FROM words ORDER BY id').all().map((r) => (r as { gloss: string | null }).gloss);
    expect(got).toEqual([...cases.map((c) => c[3]), null]);
  });
});

const tidyCases: [lemma: string, gloss: string, want: string][] = [
  ['la sosta', 'break, stop, pause [l\'interruzione, la pausa, il riposo]', 'break, stop, pause'],
  ['la frequenza', 'frequency, rate [not il tasso, la velocità', 'frequency, rate'],
  ['avanzato', 'advanced, late [avanti, davanti]', 'advanced, late'],
  ['il marzo', 'March [3rd month, not la marcia]', 'March [3rd month]'],
  ['il problema', 'problem, issue [m.!]', 'problem, issue'],
  ['il dentista', 'dentist [m.!/f.]', 'dentist [m./f.]'],
  ['incinta', 'pregnant [f.!]', 'pregnant [f.]'],
  ['santo', 'holy [noun m.: the saint]', 'holy [noun m.: saint]'],
  ['ecco', 'here [interj.: here you are!]', 'here [interj.: here you are!]'],
  ['il calcio', 'soccer ⚽, football [UK], kick', 'soccer, football [UK], kick'],
  ['la maestra', 'teacher (♀ female)', 'teacher (female)'],
  ['mille', 'thousand, 1,000, 1k', 'thousand, 1,000, 1k'],
  ['ognuno', 'everyone [antonym: nessuno] who, whoever', 'everyone; who, whoever'],
  ['la virgola', 'comma ,,,', 'comma'],
];

describe('tidyItalianGloss', () => {
  it.each(tidyCases)('%s', (lemma, gloss, want) => {
    expect(tidyItalianGloss(lemma, gloss)).toBe(want);
  });
});
