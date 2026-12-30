/**
 * Substring-first fuzzy matching for the command palette.
 * Returns the indices of the matched characters so the UI can highlight them,
 * or null when the query is not a subsequence of the text.
 */
export function fuzzyMatch(query: string, text: string): number[] | null {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const haystack = text.toLowerCase();

  const direct = haystack.indexOf(q);
  if (direct !== -1) {
    return Array.from({ length: q.length }, (_, index) => direct + index);
  }

  const indices: number[] = [];
  let cursor = 0;
  for (const char of q) {
    const found = haystack.indexOf(char, cursor);
    if (found === -1) return null;
    indices.push(found);
    cursor = found + 1;
  }
  return indices;
}

/** Lower is better: contiguous, early matches win. */
export function matchScore(indices: number[] | null, query: string): number {
  if (!indices || indices.length === 0) return query.trim() ? Number.POSITIVE_INFINITY : 0;
  const spread = indices[indices.length - 1] - indices[0];
  return spread - indices.length * 2;
}
