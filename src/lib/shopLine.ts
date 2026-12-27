/** Splits "Eggs, 1 dozen (you'll use 4)" into the food and a smaller detail line. */
export function shopLine(line: string): { name: string; detail: string } {
  const m = line.match(/^(.*?)(?:,\s*([\d¼½¾⅓⅔][^()]*?))?\s*(?:\((you'll use [^)]*)\))?$/);
  if (!m || !m[1].trim()) return { name: line, detail: '' };
  return { name: m[1].trim(), detail: [m[2]?.trim(), m[3]].filter(Boolean).join(' · ') };
}
