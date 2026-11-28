import test from 'node:test';
import assert from 'node:assert/strict';
import rehypeTechTooltips, {
  rehypeTechTooltips as namedPlugin,
  createTermsDigest,
  createTermLookup,
} from '../src/index.js';
import { STARTER_TECH_TERMS } from '../src/dictionary.js';

/**
 * Recursively collects all HAST nodes matching a predicate.
 */
function findAll(node, predicate, out = []) {
  if (!node || typeof node !== 'object') return out;
  if (predicate(node)) out.push(node);
  if (Array.isArray(node.children)) {
    for (const child of node.children) {
      findAll(child, predicate, out);
    }
  }
  return out;
}

/**
 * Serializes a minimal HAST tree (including raw nodes) to an HTML string for assertions.
 */
function serializeHast(node) {
  if (!node) return '';
  if (node.type === 'text') {
    return String(node.value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }
  if (node.type === 'raw') return node.value;
  if (node.type === 'root') {
    return (node.children || []).map(serializeHast).join('');
  }
  if (node.type === 'element') {
    const attrs = Object.entries(node.properties || {})
      .map(([key, val]) => {
        const attrName = key === 'className' ? 'class' : key;
        const attrVal = Array.isArray(val) ? val.join(' ') : String(val);
        const escaped = attrVal
          .replace(/&/g, '&amp;')
          .replace(/"/g, '&quot;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;');
        return ` ${attrName}="${escaped}"`;
      })
      .join('');
    const childrenHtml = (node.children || []).map(serializeHast).join('');
    return `<${node.tagName}${attrs}>${childrenHtml}</${node.tagName}>`;
  }
  return '';
}

function el(tagName, properties = {}, children = []) {
  return { type: 'element', tagName, properties, children };
}

function text(value) {
  return { type: 'text', value };
}

function raw(value) {
  return { type: 'raw', value };
}

function root(children) {
  return { type: 'root', children };
}

test('exports named and default plugin plus starter dictionary', () => {
  assert.equal(rehypeTechTooltips, namedPlugin);
  assert.ok(Object.keys(STARTER_TECH_TERMS).length >= 45);
  assert.equal(STARTER_TECH_TERMS.DNS.term, 'DNS');
});

test('transforms HAST <abbr> element using dictionary and native title fallback', () => {
  const tree = root([
    el('p', {}, [
      el('abbr', {}, [text('DNS')]),
      text(' and '),
      el('abbr', { title: 'Custom Acronym Expansion' }, [text('CAE')]),
    ]),
  ]);

  const plugin = rehypeTechTooltips({ terms: STARTER_TECH_TERMS });
  plugin(tree, { path: '/posts/intro.md' });

  const wrappers = findAll(
    tree,
    (n) => n.type === 'element' && n.properties?.className?.includes('tech-tooltip-wrapper')
  );
  assert.equal(wrappers.length, 2);

  const html = serializeHast(tree);
  assert.match(html, /class="tech-tooltip-trigger"/);
  assert.match(html, /aria-describedby="tech-tip-[0-9a-f]{6}-1"/);
  assert.match(html, /class="tech-tooltip-bubble"/);
  assert.match(html, /class="tech-tooltip-header"/);
  assert.match(html, /class="tech-tooltip-title-group"/);
  assert.match(html, /class="tech-tooltip-term">DNS<\/span>/);
  assert.match(html, /class="tech-tooltip-name">Domain Name System<\/span>/);
  assert.match(html, /class="tech-tooltip-category">Networking<\/span>/);
  assert.match(html, /class="tech-tooltip-definition">/);
  assert.match(html, /class="tech-tooltip-arrow" aria-hidden="true"><\/span>/);

  // Fallback native title when term is not in dictionary
  assert.match(html, /class="tech-tooltip-term">CAE<\/span>/);
  assert.match(html, /class="tech-tooltip-name">Custom Acronym Expansion<\/span>/);

  // Strictly semantic .tech-tooltip-* classes only (zero Tailwind utilities)
  assert.doesNotMatch(html, /\bpointer-events-none\b|\bbg-white\b|\bdark:/);

  // Bubble HTML must remain strictly single-line
  const rawBubbles = findAll(tree, (n) => n.type === 'raw');
  for (const bubble of rawBubbles) {
    assert.equal(bubble.value.includes('\n'), false);
  }
});

test('transforms CommonMark inline raw <abbr> + text + </abbr> sibling sequence', () => {
  const tree = root([
    el('p', {}, [
      text('Configured '),
      raw('<abbr title="Border Gateway Protocol">'),
      text('BGP'),
      raw('</abbr>'),
      text(' peering.'),
    ]),
  ]);

  rehypeTechTooltips({ terms: STARTER_TECH_TERMS })(tree, { path: '/posts/bgp.md' });

  const html = serializeHast(tree);
  assert.match(html, /class="tech-tooltip-wrapper"/);
  assert.match(html, /data-term="BGP"/);
  assert.match(html, /class="tech-tooltip-name">Border Gateway Protocol<\/span>/);
  assert.doesNotMatch(html, /<\/abbr>.*<\/abbr>/);
});

test('transforms single raw HTML block containing <abbr>...</abbr>', () => {
  const tree = root([
    raw('<p>Secured via <abbr title="Transport Layer Security">TLS</abbr> and <abbr>IAM</abbr>.</p>'),
  ]);

  rehypeTechTooltips({ terms: STARTER_TECH_TERMS })(tree, { path: '/posts/security.md' });

  const html = serializeHast(tree);
  assert.match(html, /data-term="TLS"/);
  assert.match(html, /data-term="IAM"/);
  assert.match(html, /class="tech-tooltip-name">Transport Layer Security<\/span>/);
  assert.match(html, /class="tech-tooltip-name">Identity &amp; Access Management<\/span>/);
});

test('supports autoLink: "first", "all", "off", and enabled: false', () => {
  const makeDoc = () =>
    root([
      el('p', {}, [text('First DNS mention and second DNS mention.')]),
      el('p', {}, [text('Third DNS mention.')]),
    ]);

  // autoLink: 'first' (default)
  const firstTree = makeDoc();
  rehypeTechTooltips({ terms: STARTER_TECH_TERMS, autoLink: 'first' })(firstTree, {
    path: '/posts/a.md',
  });
  const firstWrappers = findAll(
    firstTree,
    (n) => n.type === 'element' && n.properties?.className?.includes('tech-tooltip-wrapper')
  );
  assert.equal(firstWrappers.length, 1);

  // autoLink: 'all'
  const allTree = makeDoc();
  rehypeTechTooltips({ terms: STARTER_TECH_TERMS, autoLink: 'all' })(allTree, {
    path: '/posts/b.md',
  });
  const allWrappers = findAll(
    allTree,
    (n) => n.type === 'element' && n.properties?.className?.includes('tech-tooltip-wrapper')
  );
  assert.equal(allWrappers.length, 3);

  // autoLink: 'off' leaves plain text untouched, but still enhances explicit <abbr>
  const offTree = root([
    el('p', {}, [text('Plain DNS mention.')]),
    el('p', {}, [el('abbr', {}, [text('BGP')])]),
  ]);
  rehypeTechTooltips({ terms: STARTER_TECH_TERMS, autoLink: 'off' })(offTree, {
    path: '/posts/c.md',
  });
  const offWrappers = findAll(
    offTree,
    (n) => n.type === 'element' && n.properties?.className?.includes('tech-tooltip-wrapper')
  );
  assert.equal(offWrappers.length, 1);
  assert.equal(offWrappers[0].children[0].properties['data-term'], 'BGP');

  // enabled: false leaves everything untouched
  const disabledTree = root([el('p', {}, [el('abbr', {}, [text('DNS')]), text(' and BGP')])]);
  rehypeTechTooltips({ terms: STARTER_TECH_TERMS, enabled: false })(disabledTree, {
    path: '/posts/d.md',
  });
  const disabledWrappers = findAll(
    disabledTree,
    (n) => n.type === 'element' && n.properties?.className?.includes('tech-tooltip-wrapper')
  );
  assert.equal(disabledWrappers.length, 0);
});

test('matches longest term first (SigV4A vs SigV4) and plural acronyms (HBAs)', () => {
  const tree = root([
    el('p', {}, [text('Signing with SigV4A and SigV4 across multiple HBAs.')]),
  ]);

  rehypeTechTooltips({ terms: STARTER_TECH_TERMS, autoLink: 'all' })(tree, {
    path: '/posts/signing.md',
  });

  const triggers = findAll(
    tree,
    (n) => n.type === 'element' && n.properties?.className?.includes('tech-tooltip-trigger')
  );
  assert.deepEqual(
    triggers.map((t) => t.properties['data-term']),
    ['SigV4A', 'SigV4', 'HBAs']
  );

  const html = serializeHast(tree);
  assert.match(html, /class="tech-tooltip-name">AWS Signature Version 4 Asymmetric<\/span>/);
  assert.match(html, /class="tech-tooltip-name">AWS Signature Version 4<\/span>/);
  assert.match(html, /class="tech-tooltip-term">HBA<\/span>/);
  assert.match(html, /class="tech-tooltip-name">Host Bus Adapter<\/span>/);
});

test('respects skip zones (code, pre, a, h1-h6, figcaption)', () => {
  const tree = root([
    el('h1', {}, [text('DNS Heading'), text(' '), el('abbr', {}, [text('BGP')])]),
    el('h2', {}, [text('TLS Subheading')]),
    el('pre', {}, [el('code', {}, [text('const proto = "DNS";')])]),
    el('p', {}, [
      el('code', {}, [text('S3')]),
      text(' '),
      el('a', { href: 'https://example.com' }, [text('IAM'), el('abbr', {}, [text('VPC')])]),
    ]),
    el('figure', {}, [el('figcaption', {}, [text('ZFS pool diagram')])]),
    el('p', {}, [text('Real body mention of DNS.')]),
  ]);

  rehypeTechTooltips({ terms: STARTER_TECH_TERMS, autoLink: 'first' })(tree, {
    path: '/posts/skip.md',
  });

  const wrappers = findAll(
    tree,
    (n) => n.type === 'element' && n.properties?.className?.includes('tech-tooltip-wrapper')
  );
  assert.equal(wrappers.length, 1);
  assert.equal(wrappers[0].children[0].properties['data-term'], 'DNS');

  // Verify explicit <abbr> inside no-tooltip tags was unwrapped to plain text
  const h1 = tree.children[0];
  assert.equal(serializeHast(h1), '<h1>DNS Heading BGP</h1>');
});

test('enforces excludePaths for string substrings, Windows paths, and RegExp', () => {
  const makeTree = () => root([el('p', {}, [text('Running DNS and BGP in production.')])]);

  const plugin = rehypeTechTooltips({
    terms: STARTER_TECH_TERMS,
    excludePaths: ['/src/content/pages/', /^\/drafts\//],
  });

  const pagesTree = makeTree();
  plugin(pagesTree, { path: '/Users/dev/site/src/content/pages/about.md' });
  assert.equal(
    findAll(pagesTree, (n) => n.properties?.className?.includes('tech-tooltip-wrapper')).length,
    0
  );

  const winPagesTree = makeTree();
  plugin(winPagesTree, { history: ['C:\\repo\\src\\content\\pages\\now.md'] });
  assert.equal(
    findAll(winPagesTree, (n) => n.properties?.className?.includes('tech-tooltip-wrapper')).length,
    0
  );

  const regexTree = makeTree();
  plugin(regexTree, { path: '/drafts/wip.md' });
  assert.equal(
    findAll(regexTree, (n) => n.properties?.className?.includes('tech-tooltip-wrapper')).length,
    0
  );

  const blogTree = makeTree();
  plugin(blogTree, { path: '/Users/dev/site/src/content/blog/post.md' });
  assert.equal(
    findAll(blogTree, (n) => n.properties?.className?.includes('tech-tooltip-wrapper')).length,
    2
  );
});

test('escapes XSS and HTML special characters in term, name, definition, and category', () => {
  const xssTerms = {
    XSS: {
      term: 'XSS<img src=x onerror=alert(1)>',
      name: 'Cross "Site" & <Scripting>',
      definition: "Avoid <script>alert('xss')</script> & raw HTML injection.",
      category: 'Sec&"Test"<1>',
    },
  };

  // Test HAST <abbr> path
  const hastTree = root([
    el('p', {}, [el('abbr', { title: 'XSS<img src=x onerror=alert(1)>' }, [text('XSS<script>')])]),
  ]);
  rehypeTechTooltips({ terms: xssTerms })(hastTree, { path: '/posts/xss-hast.md' });

  const hastHtml = serializeHast(hastTree);
  assert.doesNotMatch(hastHtml, /<script>/i);
  assert.doesNotMatch(hastHtml, /<img\s+src=x/i);
  assert.match(hastHtml, />XSS&lt;script&gt;<\/abbr>/);
  assert.match(hastHtml, /&lt;script&gt;alert\(&#39;xss&#39;\)&lt;\/script&gt;/);
  assert.match(hastHtml, /Cross &quot;Site&quot; &amp; &lt;Scripting&gt;/);
  assert.match(hastHtml, /Sec&amp;&quot;Test&quot;&lt;1&gt;/);

  // Test single raw HTML block path
  const rawTree = root([raw('<p><abbr title="XSS<img src=x onerror=alert(1)>">XSS&amp;Test</abbr></p>')]);
  rehypeTechTooltips({ terms: xssTerms })(rawTree, { path: '/posts/xss-raw.md' });

  const rawHtml = serializeHast(rawTree);
  assert.doesNotMatch(rawHtml, /<script>/i);
  assert.doesNotMatch(rawHtml, /<img\s+src=x/i);
  assert.match(rawHtml, /data-term="XSS&amp;amp;Test"/);
});

test('createTermsDigest is deterministic and detects dictionary/option changes', () => {
  const dictA = {
    DNS: { term: 'DNS', name: 'Domain Name System', definition: 'Resolves hostnames.' },
    BGP: { term: 'BGP', name: 'Border Gateway Protocol', definition: 'Routes AS traffic.' },
  };
  const dictB = {
    BGP: { definition: 'Routes AS traffic.', name: 'Border Gateway Protocol', term: 'BGP' },
    DNS: { definition: 'Resolves hostnames.', term: 'DNS', name: 'Domain Name System' },
  };

  const d1 = createTermsDigest(dictA, { autoLink: 'first', skipTags: new Set(['code', 'pre']) });
  const d2 = createTermsDigest(dictB, { autoLink: 'first', skipTags: new Set(['pre', 'code']) });
  assert.equal(d1.length, 16);
  assert.equal(d1, d2);

  const dictModified = {
    ...dictA,
    DNS: { ...dictA.DNS, definition: 'Updated definition.' },
  };
  assert.notEqual(createTermsDigest(dictModified, { autoLink: 'first' }), d1);
  assert.notEqual(createTermsDigest(dictA, { autoLink: 'all' }), d1);
});

test('createTermLookup resolves terms, full names, aliases, and plurals case-insensitively', () => {
  const lookup = createTermLookup(STARTER_TECH_TERMS);
  assert.equal(lookup('dns')?.term, 'DNS');
  assert.equal(lookup('Domain Name System')?.term, 'DNS');
  assert.equal(lookup('OpenZFS')?.term, 'ZFS');
  assert.equal(lookup('HBAs')?.term, 'HBA');
  assert.equal(lookup('NONEXISTENT'), undefined);
});
