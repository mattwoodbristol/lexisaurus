-- Italian nouns carry their article in the lemma ("la casa"), so their English glosses drop "the"
-- (asked for 2026-11-23): "the house; the home" -> "house; home". Only short senses (up to five
-- words) of short article-led lemmas change, so idioms glossed as sentences keep "the", as do
-- "the" inside a sense ("to do the shopping") and senses that need it ("the same", "the most").
-- Mirrors dropTheFromGloss in src/core/words/gloss.ts.
CREATE TABLE the_needed (w TEXT PRIMARY KEY);
INSERT INTO the_needed(w) VALUES ('same'), ('other'), ('others'), ('most'), ('more'), ('less'), ('least'),
  ('best'), ('worst'), ('former'), ('latter'), ('one'), ('ones');

CREATE TABLE it_gloss_fix AS
WITH RECURSIVE s(id, out, rest) AS (
  SELECT id, NULL, gloss || '; ' FROM words
  WHERE lang = 'it' AND gloss IS NOT NULL AND gloss <> ''
    AND (lower(lemma) GLOB 'il *' OR lower(lemma) GLOB 'lo *' OR lower(lemma) GLOB 'la *' OR lower(lemma) GLOB 'i *'
      OR lower(lemma) GLOB 'gli *' OR lower(lemma) GLOB 'le *' OR lower(lemma) GLOB 'l''*' OR lower(lemma) GLOB 'l’*')
    AND length(trim(lemma)) - length(replace(trim(lemma), ' ', '')) <= 3
  UNION ALL
  SELECT id,
    CASE WHEN out IS NULL THEN '' ELSE out || '; ' END || (
      SELECT CASE
        WHEN lower(substr(p, 1, 4)) = 'the '
          AND length(trim(p)) - length(replace(trim(p), ' ', '')) <= 4
          AND NOT EXISTS (SELECT 1 FROM the_needed n WHERE lower(p) || ' ' LIKE 'the ' || n.w || ' %')
        THEN ltrim(substr(p, 5)) ELSE p END
      FROM (SELECT substr(rest, 1, instr(rest, '; ') - 1) AS p)
    ),
    substr(rest, instr(rest, '; ') + 2)
  FROM s WHERE rest <> ''
)
SELECT s.id, s.out AS gloss FROM s JOIN words w ON w.id = s.id WHERE s.rest = '' AND s.out <> w.gloss;

UPDATE words SET gloss = (SELECT f.gloss FROM it_gloss_fix f WHERE f.id = words.id)
WHERE id IN (SELECT id FROM it_gloss_fix);
DROP TABLE it_gloss_fix;
DROP TABLE the_needed;
