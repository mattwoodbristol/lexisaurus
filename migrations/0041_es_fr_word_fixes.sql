-- Spanish and French word-list fixes (asked for 2026-11-23).
-- Renamed in place, so status and any review history carry over: verb forms to the dictionary form
-- (carezco -> carecer), the feminine amicale -> amical, and misspellings (aversion, anilin).
-- Deleted with their cards, history and exposures: entries that are not French words (alas,
-- allènement, tralatice, allodium for alleu), stray verb forms whose verbs are already listed
-- (allègue, alliant), allégir (a rare variant; alléger is listed), ani (an obscure bird glossed as
-- "blackbird"), and two of the three spellings of "chin strap" (barbuquejo stays).
-- Wrong or thin meanings are corrected. Every change only applies while the entry is still as it was.

UPDATE words SET lemma = 'carecer', gloss = 'to lack' WHERE lang = 'es' AND lemma = 'carezco' AND gloss = 'I lack'
  AND NOT EXISTS (SELECT 1 FROM words x WHERE x.lang = 'es' AND x.lemma = 'carecer');
UPDATE words SET lemma = 'aversión' WHERE lang = 'es' AND lemma = 'aversion'
  AND NOT EXISTS (SELECT 1 FROM words x WHERE x.lang = 'es' AND x.lemma = 'aversión');
UPDATE words SET gloss = 'red-bearded' WHERE lang = 'es' AND lemma = 'barbitaheño' AND gloss = 'bearded';
UPDATE words SET gloss = 'bank, bench' WHERE lang = 'es' AND lemma = 'banco' AND gloss = 'bank';
UPDATE words SET gloss = 'sleep, dream' WHERE lang = 'es' AND lemma = 'sueño' AND gloss = 'sleep';

UPDATE words SET lemma = 'amical', gloss = 'friendly, amicable' WHERE lang = 'fr' AND lemma = 'amicale' AND gloss = 'friendly, amicable'
  AND NOT EXISTS (SELECT 1 FROM words x WHERE x.lang = 'fr' AND x.lemma = 'amical');
UPDATE words SET lemma = 'aniline', gloss = 'aniline' WHERE lang = 'fr' AND lemma = 'anilin'
  AND NOT EXISTS (SELECT 1 FROM words x WHERE x.lang = 'fr' AND x.lemma = 'aniline');
UPDATE words SET gloss = 'German' WHERE lang = 'fr' AND lemma = 'allemand' AND gloss = 'German language';
UPDATE words SET gloss = 'algebra' WHERE lang = 'fr' AND lemma = 'algèbre' AND gloss = 'algebra, mathematics';

CREATE TABLE drop_words AS SELECT id FROM words WHERE
  (lang = 'fr' AND lemma IN ('alas', 'allènement', 'tralatice', 'allodium', 'allègue', 'alliant', 'allégir', 'ani'))
  OR (lang = 'es' AND lemma IN ('barboquejo', 'barbiquejo'));
DELETE FROM reviews WHERE card_id IN (SELECT id FROM srs_cards WHERE item_type = 'word' AND item_id IN (SELECT id FROM drop_words));
DELETE FROM srs_cards WHERE item_type = 'word' AND item_id IN (SELECT id FROM drop_words);
DELETE FROM exercises WHERE item_type = 'word' AND item_id IN (SELECT id FROM drop_words);
DELETE FROM exposures WHERE word_id IN (SELECT id FROM drop_words);
DELETE FROM words WHERE id IN (SELECT id FROM drop_words);
DROP TABLE drop_words;
