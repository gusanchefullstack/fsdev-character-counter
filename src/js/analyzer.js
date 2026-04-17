// Pure analysis helpers — no DOM access.

const WORDS_PER_MINUTE = 200;

export function countCharacters(text, { excludeSpaces = false } = {}) {
  return excludeSpaces ? text.replace(/\s/g, '').length : text.length;
}

export function countWords(text) {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function countSentences(text) {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  const matches = trimmed.match(/[^.!?…]+[.!?…]+(\s|$)|[^.!?…]+$/g);
  return matches ? matches.length : 0;
}

export function computeReadingTime(text) {
  const words = countWords(text);
  if (words === 0) return { minutes: 0, display: '0 minutes' };
  const minutes = words / WORDS_PER_MINUTE;
  if (minutes < 1) return { minutes, display: '<1 minute' };
  const rounded = Math.round(minutes);
  return {
    minutes: rounded,
    display: `${rounded} minute${rounded === 1 ? '' : 's'}`,
  };
}

export function computeLetterDensity(text) {
  const letters = text.toUpperCase().match(/\p{L}/gu) ?? [];
  const total = letters.length;
  if (total === 0) return { total: 0, entries: [] };

  const counts = new Map();
  for (const ch of letters) counts.set(ch, (counts.get(ch) ?? 0) + 1);

  const entries = [...counts.entries()]
    .map(([letter, count]) => ({
      letter,
      count,
      percent: (count / total) * 100,
    }))
    .sort((a, b) => b.count - a.count || a.letter.localeCompare(b.letter));

  return { total, entries };
}

export function analyze(text, { excludeSpaces = false } = {}) {
  return {
    characters: countCharacters(text, { excludeSpaces }),
    words: countWords(text),
    sentences: countSentences(text),
    readingTime: computeReadingTime(text),
    density: computeLetterDensity(text),
  };
}
