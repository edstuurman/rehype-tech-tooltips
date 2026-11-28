export interface TechTerm {
  /** Canonical display acronym or short term (e.g. "DNS", "SigV4A"). */
  term: string;
  /** Full expansion / human-readable name (e.g. "Domain Name System"). */
  name: string;
  /** Concise definition shown inside the tooltip card. */
  definition: string;
  /** Optional category badge displayed in the tooltip header. */
  category?: string;
  /** Optional alternative names or spellings that resolve to this entry. */
  aliases?: string[];
}

export type TechTermsDictionary = Record<string, TechTerm>;

export interface RehypeTechTooltipsOptions {
  /**
   * Dictionary of technical terms used for auto-linking and `<abbr>` enrichment.
   * Defaults to `{}`.
   */
  terms?: TechTermsDictionary;
  /**
   * Controls automatic plain-text matching:
   * - `'first'` (default): wraps only the first occurrence of each canonical term per document.
   * - `'all'`: wraps every non-skipped occurrence.
   * - `'off'`: disables plain-text auto-linking (explicit `<abbr>` tags are still enhanced).
   */
  autoLink?: 'first' | 'all' | 'off';
  /** Master enable/disable switch. Defaults to `true`. */
  enabled?: boolean;
  /**
   * File path substrings or RegExp patterns where automatic plain-text linking is disabled
   * (`autoLink` forced to `'off'`). Defaults to `[]`.
   */
  excludePaths?: Array<string | RegExp>;
  /**
   * Element tag names whose subtrees are completely skipped.
   * Defaults to `['code', 'pre', 'script', 'style', 'svg']`.
   */
  skipTags?: Iterable<string>;
  /**
   * Element tag names inside which tooltips are suppressed (and `<abbr>` unwrapped to plain text).
   * Defaults to `['a', 'button', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'figcaption', 'kbd', 'samp', 'var']`.
   */
  noTooltipTags?: Iterable<string>;
  /**
   * Optional precomputed digest string (e.g. from `createTermsDigest`) accepted as a
   * serializable cache-busting option for frameworks like Astro.
   */
  digest?: string;
}

/**
 * Generates a deterministic 16-character SHA-256 hex digest for the given dictionary
 * and plugin options so incremental caches invalidate when terms change.
 */
export function createTermsDigest(
  terms?: TechTermsDictionary,
  options?: Omit<RehypeTechTooltipsOptions, 'terms' | 'digest'> & Record<string, unknown>
): string;

/**
 * Creates an O(1) case-insensitive lookup function for a `TechTermsDictionary`,
 * supporting canonical terms, full names, aliases, and pluralized acronyms.
 */
export function createTermLookup(
  terms?: TechTermsDictionary
): (query: string) => TechTerm | undefined;

/**
 * Rehype plugin that transforms `<abbr>` tags and dictionary acronyms into static,
 * accessible `.tech-tooltip-wrapper` definition cards at build time.
 */
export function rehypeTechTooltips(
  options?: RehypeTechTooltipsOptions
): (tree: any, file?: { path?: string; history?: string[] }) => void;

export default rehypeTechTooltips;
