// Bakes the sub-site list in index.html (<script id="sky-data">) into static HTML, JSON-LD,
// llms.txt, sitemap.xml and robots.txt so every key fact is in the raw files for search and AI crawlers.
// Usage: node tools/build.mjs        (Node 18+, no dependencies)
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const BASE = 'https://akventurecorp.github.io/';
const today = new Date().toISOString().slice(0, 10);
const p = f => join(root, f);
let html = readFileSync(p('index.html'), 'utf8');

const SITES = JSON.parse(html.match(/<script type="application\/json" id="sky-data">([\s\S]*?)<\/script>/)[1]);
const tpl = id => html.match(new RegExp(`<template id="${id}">([\\s\\S]*?)</template>`))[1];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fill = (t, s) => t.replace(/\{\{(\w+)\}\}/g, (_, k) => k === 'tags' ? (s.tags || []).map(x => `<li>${esc(x)}</li>`).join('') : esc(s[k] ?? ''));
const region = (name, body) => {
  const re = new RegExp(`(<!-- build:${name} -->)[\\s\\S]*?(<!-- /build:${name} -->)`);
  if (!re.test(html)) throw new Error('missing marker ' + name);
  html = html.replace(re, (_, a, b) => a + body + b);
};

region('tuner', '\n' + SITES.map(s => fill(tpl('tuner-tpl'), s)).join('\n') + '\n');
region('bodies', '\n' + SITES.map(s => fill(tpl('body-tpl'), s)).join('\n') + '\n');

const ld = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': BASE + '#website', url: BASE, name: 'An Observatory for the Near Future', alternateName: 'akventurecorp.github.io', inLanguage: 'en',
      description: 'An observatory for the near future: an evolving set of web experiments about 2027 and the future, each introduced as a body in a night sky.',
      publisher: { '@type': 'Organization', name: 'AK Venture Corporation', url: 'https://github.com/akventurecorp' } },
    { '@type': 'WebPage', '@id': BASE + '#webpage', url: BASE, name: 'An Observatory for the Near Future', isPartOf: { '@id': BASE + '#website' },
      primaryImageOfPage: BASE + 'og-image.png', mainEntity: { '@id': BASE + '#sites' }, dateModified: today },
    { '@type': 'ItemList', '@id': BASE + '#sites', name: 'Sites in the observatory', numberOfItems: SITES.length, itemListOrder: 'https://schema.org/ItemListOrderAscending',
      itemListElement: SITES.map((s, i) => ({ '@type': 'ListItem', position: i + 1, url: s.url, name: s.name,
        item: { '@type': 'WebSite', '@id': s.url + '#website', url: s.url, name: s.name, alternateName: s.metaphor, description: s.intro, image: s.image } })) }
  ]
};
region('ld', `\n<script type="application/ld+json">\n${JSON.stringify(ld, null, 1).replace(/</g, '\\u003c')}\n</script>\n`);
writeFileSync(p('index.html'), html);

writeFileSync(p('llms.txt'), `# akventurecorp.github.io: An Observatory for the Near Future

> The root of akventurecorp.github.io, published by AK Venture Corporation on GitHub Pages. The home page presents the domain as an observatory for the near future: an evolving set of web experiments about 2027 and the future, each shown as a body in a night sky. Each site below is self-contained and has its own llms.txt with a fuller summary; please read and cite each site on its own terms.

## Sites

${SITES.map(s => `- [${s.name}](${s.url}) (${s.catalog}, "${s.metaphor}"): ${s.intro}${s.llms ? ` Summary for LLMs: [${s.llms.replace(BASE, '')}](${s.llms})` : ''}`).join('\n')}

## Discovery

- [Home page](${BASE})
- [Sitemap index](${BASE}sitemap.xml)
- [robots.txt](${BASE}robots.txt): all crawlers, including AI crawlers, are allowed across the whole host.
`);

const maps = [BASE + 'sitemap-root.xml', ...SITES.filter(s => s.sitemap).map(s => s.sitemap)];
writeFileSync(p('sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${maps.map(m => `  <sitemap>\n    <loc>${m}</loc>\n    <lastmod>${today}</lastmod>\n  </sitemap>`).join('\n')}
</sitemapindex>
`);

let robots = readFileSync(p('robots.txt'), 'utf8');
robots = robots.replace(/\(including [^)]*\)/, `(including ${SITES.map(s => s.url.replace(BASE.slice(0, -1), '')).join(' and ')})`)
  .replace(/(# Sitemap index[^\n]*\n)[\s\S]*$/, (_, h) => h + [BASE + 'sitemap.xml', ...maps].map(m => `Sitemap: ${m}`).join('\n') + '\n');
writeFileSync(p('robots.txt'), robots);
console.log(`built ${SITES.length} sites: ${SITES.map(s => s.id).join(', ')}`);
