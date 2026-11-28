import crypto from 'node:crypto';

const DEFAULT_SKIP_TAGS = new Set(['code', 'pre', 'script', 'style', 'svg']);
const DEFAULT_NO_TOOLTIP_TAGS = new Set([
  'a',
  'button',
  'h1',
  'h2',
  'h3',
  'h4',
  'h5',
  'h6',
  'figcaption',
  'kbd',
  'samp',
  'var',
]);

/**
 * Escapes regex metacharacters in a literal dictionary term.
 * @param {string} str
 * @returns {string}
 */
function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Escapes HTML special characters for safe attribute and inner HTML rendering.
 * @param {unknown} str
 * @returns {string}
 */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Recursively normalizes values (including Sets and object key ordering)
 * for deterministic digest hashing.
 * @param {unknown} value
 * @returns {unknown}
 */
function normalizeForDigest(value) {
  if (value instanceof Set) {
    return Array.from(value, (item) => normalizeForDigest(item)).sort();
  }
  if (value instanceof RegExp) {
    return value.toString();
  }
  if (Array.isArray(value)) {
    return value.map((item) => normalizeForDigest(item));
  }
  if (value && typeof value === 'object') {
    const sorted = {};
    for (const key of Object.keys(value).sort()) {
      const normalized = normalizeForDigest(value[key]);
      if (normalized !== undefined) {
        sorted[key] = normalized;
      }
    }
    return sorted;
  }
  return value;
}

/**
 * Creates a deterministic 16-character SHA-256 hex digest of the dictionary and
 * plugin options. Useful as a serializable cache-busting option (`digest`) in
 * build tools such as Astro's incremental Content Layer.
 *
 * @param {Record<string, any>} [terms={}]
 * @param {Record<string, any>} [options={}]
 * @returns {string}
 */
export function createTermsDigest(terms = {}, options = {}) {
  const payload = normalizeForDigest({ terms: terms ?? {}, options: options ?? {} });
  return crypto
    .createHash('sha256')
    .update(JSON.stringify(payload))
    .digest('hex')
    .slice(0, 16);
}

/**
 * Builds an O(1) case-insensitive lookup function for a dictionary of technical terms,
 * supporting keys, canonical `term` values, full `name`s, `aliases`, and pluralized acronyms.
 *
 * @param {Record<string, any>} [terms={}]
 * @returns {(query: string) => any | undefined}
 */
export function createTermLookup(terms = {}) {
  const lookupMap = new Map();

  for (const [key, entry] of Object.entries(terms || {})) {
    if (!entry || typeof entry !== 'object') continue;
    lookupMap.set(key.toLowerCase(), entry);

    if (typeof entry.term === 'string' && entry.term.trim()) {
      lookupMap.set(entry.term.trim().toLowerCase(), entry);
    }
    if (typeof entry.name === 'string' && entry.name.trim()) {
      lookupMap.set(entry.name.trim().toLowerCase(), entry);
    }
    if (Array.isArray(entry.aliases)) {
      for (const alias of entry.aliases) {
        if (typeof alias !== 'string') continue;
        const aliasLower = alias.trim().toLowerCase();
        if (aliasLower && !lookupMap.has(aliasLower)) {
          lookupMap.set(aliasLower, entry);
        }
      }
    }
  }

  return function getTechTerm(query) {
    if (!query || typeof query !== 'string') return undefined;
    const trimmed = query.trim();
    if (!trimmed) return undefined;

    const direct = lookupMap.get(trimmed.toLowerCase());
    if (direct) return direct;

    // Support pluralized acronyms like "ASTs", "HBAs", "LLMs", "VLANs"
    if (trimmed.length > 2 && trimmed.endsWith('s')) {
      return lookupMap.get(trimmed.slice(0, -1).toLowerCase());
    }
    return undefined;
  };
}

/**
 * Builds a single compiled regex matching all canonical terms (and short single-token
 * acronym aliases) from `terms`, sorted longest-first so e.g. `SigV4A` matches before `SigV4`.
 *
 * @param {Record<string, any>} [terms={}]
 * @returns {RegExp | null}
 */
function buildAutoTermRegex(terms = {}) {
  const patterns = new Set();

  for (const entry of Object.values(terms || {})) {
    if (!entry || typeof entry !== 'object') continue;
    const term = typeof entry.term === 'string' ? entry.term.trim() : '';
    if (!term) continue;

    // Allow optional plural 's' for all-uppercase acronyms not ending in S (e.g. AST -> ASTs, HBA -> HBAs)
    if (/^[A-Z]{2,}$/.test(term) && !term.endsWith('S')) {
      patterns.add(`${escapeRegExp(term)}s?`);
    } else {
      patterns.add(escapeRegExp(term));
    }

    if (Array.isArray(entry.aliases)) {
      for (const alias of entry.aliases) {
        if (typeof alias !== 'string') continue;
        const trimmedAlias = alias.trim();
        // Include single-token aliases (e.g. OpenZFS, OpenTofu, PVE, FOUC)
        if (trimmedAlias && !/\s/.test(trimmedAlias) && trimmedAlias !== term) {
          patterns.add(escapeRegExp(trimmedAlias));
        }
      }
    }
  }

  if (patterns.size === 0) return null;

  const sorted = Array.from(patterns).sort((a, b) => b.length - a.length);
  // Lookbehind prevents matching inside words, URLs, paths, or hyphenated identifiers;
  // lookahead prevents matching inside words, URLs, or file extensions (while allowing trailing punctuation).
  return new RegExp(
    `(?<![A-Za-z0-9_/:.-])(?:${sorted.join('|')})(?![A-Za-z0-9_+/:-]|\\.[A-Za-z0-9])`,
    'g'
  );
}

/**
 * Extracts an optional `title="..."` attribute from an opening `<abbr ...>` tag string.
 * @param {string} openTag
 * @returns {string}
 */
function extractTitleAttr(openTag) {
  const m = openTag.match(/\btitle=(?:"([^"]*)"|'([^']*)')/i);
  return m ? (m[1] ?? m[2] ?? '').trim() : '';
}

/**
 * Builds the single-line `<span role="tooltip" ...>` bubble HTML string.
 * Kept strictly single-line (no `\n`) so heading slugifiers (such as Astro's `rehypeHeadingIds`)
 * do not misparse the tooltip bubble when extracting heading text and anchor slugs.
 *
 * @param {string} termText
 * @param {string} nativeTitle
 * @param {string} tooltipId
 * @param {(query: string) => any | undefined} lookup
 */
function resolveTooltipMeta(termText, nativeTitle, tooltipId, lookup) {
  const termInfo = lookup(termText) || (nativeTitle ? lookup(nativeTitle) : undefined);
  const badgeTerm = termInfo?.term || termText;
  const displayName = termInfo?.name || nativeTitle || termText;
  const definition = termInfo?.definition || nativeTitle || displayName;
  const category = termInfo?.category;

  const fallbackTitle =
    displayName && displayName !== badgeTerm
      ? `${badgeTerm} — ${displayName}: ${definition}`
      : `${badgeTerm}: ${definition}`;

  const bubbleHtml =
    `<span id="${escapeHtml(tooltipId)}" role="tooltip" class="tech-tooltip-bubble">` +
    `<span class="tech-tooltip-header">` +
    `<span class="tech-tooltip-title-group">` +
    `<span class="tech-tooltip-term">${escapeHtml(badgeTerm)}</span>` +
    (displayName && displayName !== badgeTerm
      ? `<span class="tech-tooltip-name">${escapeHtml(displayName)}</span>`
      : '') +
    `</span>` +
    (category
      ? `<span class="tech-tooltip-category">${escapeHtml(category)}</span>`
      : '') +
    `</span>` +
    `<span class="tech-tooltip-definition">${escapeHtml(definition)}</span>` +
    `<span class="tech-tooltip-arrow" aria-hidden="true"></span>` +
    `</span>`;

  return { termInfo, fallbackTitle, bubbleHtml };
}

/**
 * Creates a HAST element node representing `.tech-tooltip-wrapper`.
 * @param {string} termText
 * @param {string} nativeTitle
 * @param {string} tooltipId
 * @param {(query: string) => any | undefined} lookup
 */
function createTooltipHastNode(termText, nativeTitle, tooltipId, lookup) {
  const { fallbackTitle, bubbleHtml } = resolveTooltipMeta(termText, nativeTitle, tooltipId, lookup);

  return {
    type: 'element',
    tagName: 'span',
    properties: {
      className: ['tech-tooltip-wrapper'],
    },
    children: [
      {
        type: 'element',
        tagName: 'abbr',
        properties: {
          className: ['tech-tooltip-trigger'],
          'aria-describedby': tooltipId,
          title: fallbackTitle,
          'data-tooltip-id': tooltipId,
          'data-term': termText,
        },
        children: [{ type: 'text', value: termText }],
      },
      {
        type: 'raw',
        value: bubbleHtml,
      },
    ],
  };
}

/**
 * Builds full raw HTML wrapper string (for raw HTML block nodes).
 * @param {string} termText
 * @param {string} nativeTitle
 * @param {string} tooltipId
 * @param {(query: string) => any | undefined} lookup
 */
function createTooltipHtmlString(termText, nativeTitle, tooltipId, lookup) {
  const { fallbackTitle, bubbleHtml } = resolveTooltipMeta(termText, nativeTitle, tooltipId, lookup);
  return (
    `<span class="tech-tooltip-wrapper">` +
    `<abbr class="tech-tooltip-trigger" aria-describedby="${escapeHtml(tooltipId)}" title="${escapeHtml(fallbackTitle)}" data-tooltip-id="${escapeHtml(tooltipId)}" data-term="${escapeHtml(termText)}">${escapeHtml(termText)}</abbr>` +
    bubbleHtml +
    `</span>`
  );
}

/**
 * Checks whether a normalized file path matches any excluded path rule.
 * @param {string} normalizedPath
 * @param {Array<string | RegExp>} excludePaths
 * @returns {boolean}
 */
function isPathExcluded(normalizedPath, excludePaths) {
  if (!Array.isArray(excludePaths) || excludePaths.length === 0) return false;
  for (const rule of excludePaths) {
    if (typeof rule === 'string' && rule.length > 0) {
      const normalizedRule = rule.replace(/\\/g, '/');
      if (normalizedPath.includes(normalizedRule)) return true;
    } else if (rule instanceof RegExp) {
      if (rule.test(normalizedPath)) return true;
    }
  }
  return false;
}

/**
 * Normalizes a tag list option into a lowercase `Set<string>`.
 * @param {Iterable<string> | undefined} tags
 * @param {Set<string>} fallback
 * @returns {Set<string>}
 */
function normalizeTagSet(tags, fallback) {
  if (!tags) return fallback;
  return new Set(Array.from(tags, (tag) => String(tag).toLowerCase()));
}

let fallbackBatchSeq = 0;

/**
 * Rehype plugin that compiles semantic `<abbr>` elements and plain-text dictionary
 * acronyms into static `.tech-tooltip-wrapper` markup at build time, keeping the
 * dictionary 100% server-side (zero runtime dictionary bytes shipped to clients).
 *
 * @param {{
 *   terms?: Record<string, any>;
 *   autoLink?: 'first' | 'all' | 'off';
 *   enabled?: boolean;
 *   excludePaths?: Array<string | RegExp>;
 *   skipTags?: Iterable<string>;
 *   noTooltipTags?: Iterable<string>;
 *   digest?: string;
 * }} [options={}]
 */
export function rehypeTechTooltips(options = {}) {
  const {
    terms = {},
    autoLink = 'first',
    enabled = true,
    excludePaths = [],
    skipTags,
    noTooltipTags,
  } = options;

  const lookup = createTermLookup(terms);
  const autoTermRegex = buildAutoTermRegex(terms);
  const skipTagSet = normalizeTagSet(skipTags, DEFAULT_SKIP_TAGS);
  const noTooltipTagSet = normalizeTagSet(noTooltipTags, DEFAULT_NO_TOOLTIP_TAGS);

  return (tree, file) => {
    if (enabled === false) return;

    const fileIdentity = file?.path || file?.history?.[0] || `doc-${++fallbackBatchSeq}`;
    const normalizedPath = String(fileIdentity).replace(/\\/g, '/');
    const excluded = isPathExcluded(normalizedPath, excludePaths);
    const autoLinkMode = excluded ? 'off' : (autoLink ?? 'first');
    const fileHash = crypto.createHash('sha1').update(String(fileIdentity)).digest('hex').slice(0, 6);
    let counter = 0;
    const nextId = () => `tech-tip-${fileHash}-${++counter}`;

    // Tracks canonical terms already wrapped in the current document
    const seenTerms = new Set();

    const getCanonicalKey = (termText, nativeTitle = '') => {
      const info = lookup(termText) || (nativeTitle ? lookup(nativeTitle) : undefined);
      return info ? String(info.term).toLowerCase() : termText.trim().toLowerCase();
    };

    const shouldWrapTerm = (termText, nativeTitle = '') => {
      const key = getCanonicalKey(termText, nativeTitle);
      if (!key) return false;
      if (autoLinkMode === 'first') {
        if (seenTerms.has(key)) return false;
        seenTerms.add(key);
      }
      return true;
    };

    /**
     * Single top-to-bottom document traversal so the first occurrence in reading order
     * always wins when `autoLink === 'first'`.
     * @param {any} node
     * @param {boolean} insideNoTooltipZone
     */
    function transformNode(node, insideNoTooltipZone = false) {
      if (!node || !Array.isArray(node.children)) return;
      if (node.type === 'element' && skipTagSet.has(String(node.tagName).toLowerCase())) return;
      if (
        node.type === 'element' &&
        Array.isArray(node.properties?.className) &&
        node.properties.className.includes('tech-tooltip-wrapper')
      ) {
        return;
      }

      const noTooltipHere =
        insideNoTooltipZone ||
        (node.type === 'element' && noTooltipTagSet.has(String(node.tagName).toLowerCase()));

      const nextChildren = [];
      const children = node.children;

      for (let i = 0; i < children.length; i++) {
        const child = children[i];

        // Case 1: CommonMark inline HTML sibling sequence:
        // raw("<abbr...>") + text("...") [+ text...] + raw("</abbr>")
        if (
          child.type === 'raw' &&
          typeof child.value === 'string' &&
          /^<abbr(?:\s+(?:"[^"]*"|'[^']*'|[^>"'])*)?>$/i.test(child.value.trim()) &&
          !child.value.includes('tech-tooltip-trigger')
        ) {
          let closeIdx = -1;
          let combinedText = '';
          let validTextOnly = true;

          for (let j = i + 1; j < children.length; j++) {
            const sib = children[j];
            if (sib.type === 'raw' && typeof sib.value === 'string' && /^<\/abbr>$/i.test(sib.value.trim())) {
              closeIdx = j;
              break;
            }
            if (sib.type === 'text') {
              combinedText += sib.value;
            } else {
              validTextOnly = false;
              break;
            }
          }

          const termText = combinedText.trim();
          if (closeIdx !== -1 && validTextOnly && termText) {
            const nativeTitle = extractTitleAttr(child.value);
            if (!noTooltipHere && shouldWrapTerm(termText, nativeTitle)) {
              nextChildren.push(createTooltipHastNode(termText, nativeTitle, nextId(), lookup));
            } else {
              nextChildren.push({ type: 'text', value: termText });
            }
            i = closeIdx;
            continue;
          }
        }

        // Case 2: HAST `element` with tagName === 'abbr'
        if (child.type === 'element' && String(child.tagName).toLowerCase() === 'abbr') {
          const classes = Array.isArray(child.properties?.className)
            ? child.properties.className
            : String(child.properties?.className || '').split(/\s+/);
          if (!classes.includes('tech-tooltip-trigger')) {
            const textContent = (child.children || [])
              .filter((c) => c.type === 'text')
              .map((c) => c.value)
              .join('')
              .trim();
            if (textContent) {
              const nativeTitle = String(child.properties?.title || '').trim();
              if (!noTooltipHere && shouldWrapTerm(textContent, nativeTitle)) {
                nextChildren.push(createTooltipHastNode(textContent, nativeTitle, nextId(), lookup));
              } else {
                nextChildren.push({ type: 'text', value: textContent });
              }
              continue;
            }
          }
        }

        // Case 3: Single raw HTML block containing `<abbr>...</abbr>`
        if (
          child.type === 'raw' &&
          typeof child.value === 'string' &&
          /<abbr(?:\s|>)/i.test(child.value) &&
          /<\/abbr>/i.test(child.value)
        ) {
          child.value = child.value.replace(
            /(<abbr(?:\s+(?:"[^"]*"|'[^']*'|[^>"'])*)?>)([^<]+)<\/abbr>/gi,
            (_full, openTag, innerText) => {
              if (openTag.includes('tech-tooltip-trigger')) return _full;
              const termText = String(innerText).trim();
              if (!termText) return _full;
              const nativeTitle = extractTitleAttr(openTag);
              if (!noTooltipHere && shouldWrapTerm(termText, nativeTitle)) {
                return createTooltipHtmlString(termText, nativeTitle, nextId(), lookup);
              }
              return escapeHtml(termText);
            }
          );
        }

        // Case 4: Plain-text node auto-detection (when autoLink is 'first' or 'all')
        if (
          !noTooltipHere &&
          autoTermRegex &&
          (autoLinkMode === 'first' || autoLinkMode === 'all') &&
          child.type === 'text' &&
          typeof child.value === 'string' &&
          child.value.length >= 2
        ) {
          const text = child.value;
          autoTermRegex.lastIndex = 0;
          let match;
          let lastIndex = 0;
          let replacedAny = false;

          while ((match = autoTermRegex.exec(text)) !== null) {
            const matchedText = match[0];
            const termInfo = lookup(matchedText);
            if (!termInfo) continue;

            if (!shouldWrapTerm(matchedText)) {
              continue;
            }

            if (match.index > lastIndex) {
              nextChildren.push({
                type: 'text',
                value: text.slice(lastIndex, match.index),
              });
            }

            nextChildren.push(createTooltipHastNode(matchedText, '', nextId(), lookup));
            lastIndex = match.index + matchedText.length;
            replacedAny = true;
          }

          if (replacedAny) {
            if (lastIndex < text.length) {
              nextChildren.push({
                type: 'text',
                value: text.slice(lastIndex),
              });
            }
            continue;
          }
        }

        transformNode(child, noTooltipHere);
        nextChildren.push(child);
      }

      node.children = nextChildren;
    }

    transformNode(tree, false);
  };
}

export default rehypeTechTooltips;
