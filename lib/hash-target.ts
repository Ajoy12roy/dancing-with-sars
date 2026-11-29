/**
 * lib/hash-target.ts
 *
 * Pure helpers to determine whether a URL hash targets an element inside
 * the collapsed "Technical details for researchers" panel on /how-it-works.
 */

export const TECHNICAL_DETAILS_SECTION_IDS = [
  'technical-details',
  'radar-fundamentals',
  'physical-mechanisms',
  'accessibility',
  'ai-usage',
  'what-we-do-not-do',
  'earth-engine-export',
] as const;

/**
 * Normalizes a window.location.hash string into an element ID (without '#').
 */
export function extractHashId(hash: string): string {
  if (!hash) return '';
  const trimmed = hash.trim();
  const withoutHash = trimmed.startsWith('#') ? trimmed.slice(1) : trimmed;
  if (!withoutHash) return '';
  try {
    return decodeURIComponent(withoutHash).trim();
  } catch {
    return withoutHash.trim();
  }
}

/**
 * Returns true if the given URL hash matches any ID in `innerIds`.
 */
export function shouldOpenPanelForHash(
  hash: string,
  innerIds: readonly string[] = TECHNICAL_DETAILS_SECTION_IDS
): boolean {
  const id = extractHashId(hash);
  if (!id) return false;
  return innerIds.includes(id);
}
