# rehype-tech-tooltips

Build-time [rehype](https://github.com/rehypejs/rehype) plugin and zero-dependency accessible tooltip runtime that compiles `<abbr>` tags and dictionary acronyms into static floating definition cards—shipping **0 bytes of dictionary data** to the browser.

Built for [stuurman.com](https://www.stuurman.com) and designed to work seamlessly with Astro, Markdown/MDX, unified/rehype pipelines, and any static or server-rendered site—with or without Tailwind CSS.

## Features

- **Zero runtime dependencies** & **0 bytes of client dictionary**: definitions are compiled into static HTML at build time.
- **Longest-first plain-text auto-linking**: matches `SigV4A` before `SigV4`, supports single-token aliases (`OpenZFS`, `OpenTofu`), and handles pluralized uppercase acronyms (`HBAs`, `ASTs`).
- **Enhances existing `<abbr>` tags**: works with HAST `<abbr>` elements, CommonMark inline raw `<abbr>...</abbr>` siblings, and raw HTML blocks—falling back gracefully to native `title="..."` attributes.
- **Smart skip zones**: ignores `<code>`, `<pre>`, `<script>`, `<style>`, `<svg>`, and suppresses tooltips inside headings (`<h1>`–`<h6>`), links (`<a>`), `<button>`, `<figcaption>`, `<kbd>`, `<samp>`, and `<var>`.
- **Single-line bubble HTML**: avoids `\n` inside tooltip markup so heading slugifiers (like Astro's `rehypeHeadingIds`) are never disrupted.
- **Accessible & responsive client runtime (`rehype-tech-tooltips/client`)**: viewport & container collision clamping, arrow alignment, `Tab` focus / `Escape` dismissal, and touch tap-toggling.
- **Standalone CSS (`rehype-tech-tooltips/styles.css`)**: glassmorphism light and dark (`.dark` / `html.dark`) styling using semantic `.tech-tooltip-*` classes—no Tailwind CSS required.
- **Starter dictionary (`rehype-tech-tooltips/dictionary`)**: 50 curated Cloud, Networking, Security, Storage, Hardware, Virtualization, DevOps, and Architecture terms ready out of the box.

## Installation

```bash
npm install rehype-tech-tooltips
```

## Quick Start (Astro)

### 1. Configure the rehype plugin in `astro.config.mjs`

```js
import { defineConfig } from 'astro/config';
import {
  rehypeTechTooltips,
  createTermsDigest,
} from 'rehype-tech-tooltips';
import { STARTER_TECH_TERMS } from 'rehype-tech-tooltips/dictionary';

const customTerms = {
  ...STARTER_TECH_TERMS,
  OTel: {
    term: 'OTel',
    name: 'OpenTelemetry',
    definition: 'Vendor-neutral observability framework for traces, metrics, and logs.',
    category: 'Reliability',
    aliases: ['OpenTelemetry'],
  },
};

const tooltipOptions = {
  terms: customTerms,
  autoLink: 'first',
  excludePaths: ['/src/content/pages/'],
};

export default defineConfig({
  markdown: {
    rehypePlugins: [
      [
        rehypeTechTooltips,
        {
          ...tooltipOptions,
          // Ensures Astro incremental builds invalidate when your dictionary changes
          digest: createTermsDigest(customTerms, tooltipOptions),
        },
      ],
    ],
  },
});
```

### 2. Load the stylesheet and client enhancement script

Import the standalone CSS and client runtime in your layout or article component:

```astro
---
import 'rehype-tech-tooltips/styles.css';
---

<script>
  import 'rehype-tech-tooltips/client';
</script>
```

Or initialize with a custom reading container selector for horizontal clamping:

```js
import { initTechTooltips } from 'rehype-tech-tooltips/client';

initTechTooltips({
  containerSelector: '.prose, article, main',
});
```

## Quick Start (unified / rehype)

```js
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import rehypeStringify from 'rehype-stringify';
import { rehypeTechTooltips } from 'rehype-tech-tooltips';
import { STARTER_TECH_TERMS } from 'rehype-tech-tooltips/dictionary';

const file = await unified()
  .use(remarkParse)
  .use(remarkRehype, { allowDangerousHtml: true })
  .use(rehypeTechTooltips, { terms: STARTER_TECH_TERMS, autoLink: 'first' })
  .use(rehypeStringify, { allowDangerousHtml: true })
  .process('Routing packets with BGP and securing them via <abbr>TLS</abbr>.');

console.log(String(file));
```

## API

### `rehypeTechTooltips(options?)`

Default and named export from `rehype-tech-tooltips`.

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `terms` | `Record<string, TechTerm>` | `{}` | Dictionary of terms (`{ term, name, definition, category?, aliases? }`). |
| `autoLink` | `'first' \| 'all' \| 'off'` | `'first'` | Controls plain-text matching: first occurrence per document, all occurrences, or `<abbr>`-only. |
| `enabled` | `boolean` | `true` | Master toggle to disable the plugin cleanly. |
| `excludePaths` | `Array<string \| RegExp>` | `[]` | File path substrings or patterns where `autoLink` is forced to `'off'` (explicit `<abbr>` tags remain enhanced). |
| `skipTags` | `Iterable<string>` | `['code', 'pre', 'script', 'style', 'svg']` | Element subtrees skipped completely. |
| `noTooltipTags` | `Iterable<string>` | `['a', 'button', 'h1'..'h6', 'figcaption', 'kbd', 'samp', 'var']` | Elements inside which tooltips are suppressed and `<abbr>` tags unwrap to plain text. |
| `digest` | `string` | `undefined` | Optional cache-busting string (e.g. from `createTermsDigest`) for incremental build systems. |

### `createTermsDigest(terms?, options?)`

Returns a deterministic 16-character SHA-256 hex digest of your dictionary and options. Pass it as `digest` in Astro's `markdown.rehypePlugins` configuration so incremental builds re-process Markdown whenever terms are edited.

### `createTermLookup(terms?)`

Returns an `O(1)` case-insensitive lookup function `(query: string) => TechTerm | undefined` supporting canonical terms, full names, aliases, and pluralized acronyms.

### `initTechTooltips(options?)` (`rehype-tech-tooltips/client`)

Initializes delegated hover, `Tab` focus, `Escape` dismissal, touch tap-toggling, and viewport/container collision clamping. Importing `rehype-tech-tooltips/client` auto-initializes when `document` is defined.

## Styling

`rehype-tech-tooltips/styles.css` styles the semantic `.tech-tooltip-*` classes emitted by the plugin:

- `.tech-tooltip-wrapper`
- `.tech-tooltip-trigger`
- `.tech-tooltip-bubble` (supports `.is-active` and `.is-flipped`)
- `.tech-tooltip-header`
- `.tech-tooltip-title-group`
- `.tech-tooltip-term`
- `.tech-tooltip-name`
- `.tech-tooltip-category`
- `.tech-tooltip-definition`
- `.tech-tooltip-arrow`

Dark mode activates automatically when an ancestor (such as `<html>` or `<body>`) has the `.dark` class.

## License

MIT © 2026 [Edouard Stuurman](https://www.stuurman.com)
