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
const tpl = id => html.match(new RegExp(`<script type="text/template" id="${id}">([\\s\\S]*?)</script>`))[1];
const ORG_ID = BASE + '#organization';
const ORG = { '@type': 'Organization', '@id': ORG_ID, name: 'AK Venture Corporation', url: BASE,
  logo: { '@type': 'ImageObject', url: BASE + 'logo.png', width: 512, height: 512 }, sameAs: ['https://github.com/akventurecorp'] };
const strip = s => s.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;|&rsquo;/g, "'").replace(/\s+/g, ' ').trim();
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
const sitesSentence = `There are ${SITES.length} sites so far: ` + SITES.map(s => `${s.name} (${s.url}), ${s.short}`).join('; ') + '. More are still forming.';
const FAQ = JSON.parse(html.match(/<script type="application\/json" id="faq-data">([\s\S]*?)<\/script>/)[1])
  .map(f => ({ q: f.q, a: f.a.replace('{{sites}}', sitesSentence) }));
const linkify = t => esc(t).replace(/(https:\/\/akventurecorp\.github\.io\/[\w-]*\/?|github\.com\/akventurecorp\/akventurecorp\.github\.io)/g, u => `<a href="${u.startsWith('http') ? u : 'https://' + u + '/issues'}">${u}</a>`);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fill = (t, s) => t.replace(/\{\{(\w+)\}\}/g, (_, k) => k === 'tags' ? (s.tags || []).map(x => `<li>${esc(x)}</li>`).join('') : esc(s[k] ?? ''));
const region = (name, body) => {
  const re = new RegExp(`(<!-- build:${name} -->)[\\s\\S]*?(<!-- /build:${name} -->)`);
  if (!re.test(html)) throw new Error('missing marker ' + name);
  html = html.replace(re, (_, a, b) => a + body + b);
};

region('tuner', '\n' + SITES.map(s => fill(tpl('tuner-tpl'), s)).join('\n') + '\n');
region('bodies', '\n' + SITES.map(s => fill(tpl('body-tpl'), s)).join('\n') + '\n');
region('faq', '\n' + FAQ.map((f, i) => `<details class="qa panel reveal"${i ? '' : ' open'}><summary><h3>${esc(f.q)}</h3></summary><p>${linkify(f.a)}</p></details>`).join('\n') + '\n');
region('more', SITES.map(s => `<li><a href="${esc(s.url)}"><span>${esc(s.catalog)} · ${esc(s.metaphor)}</span>${esc(s.name)}</a></li>`).join(''));

const ld = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': BASE + '#website', url: BASE, name: 'An Observatory for the Near Future', alternateName: 'akventurecorp.github.io', inLanguage: 'en',
      description: 'An observatory for the near future: an evolving set of web experiments about 2027 and the future, each introduced as a body in a night sky.',
      publisher: { '@id': ORG_ID } },
    ORG,
    { '@type': 'WebPage', '@id': BASE + '#webpage', url: BASE, name: 'An Observatory for the Near Future', isPartOf: { '@id': BASE + '#website' }, inLanguage: 'en',
      description: strip(html.match(/<meta name="description" content="([^"]*)"/)[1]), about: { '@id': ORG_ID }, publisher: { '@id': ORG_ID },
      primaryImageOfPage: { '@type': 'ImageObject', url: BASE + 'og-image.png', width: 1200, height: 630 }, mainEntity: { '@id': BASE + '#sites' },
      breadcrumb: { '@id': BASE + '#breadcrumb' }, dateModified: today,
      speakable: { '@type': 'SpeakableSpecification', cssSelector: ['#summary', '#plain', '#faq-list'] } },
    { '@type': 'BreadcrumbList', '@id': BASE + '#breadcrumb', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Observatory', item: BASE }] },
    { '@type': 'FAQPage', '@id': BASE + '#faq', url: BASE + '#faq', isPartOf: { '@id': BASE + '#webpage' },
      mainEntity: FAQ.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
    { '@type': 'ItemList', '@id': BASE + '#sites', name: 'Sites in the observatory', numberOfItems: SITES.length, itemListOrder: 'https://schema.org/ItemListOrderAscending',
      itemListElement: SITES.map((s, i) => ({ '@type': 'ListItem', position: i + 1, url: s.url, name: s.name,
        item: { '@type': 'WebSite', '@id': s.url + '#website', url: s.url, name: s.name, alternateName: s.metaphor, description: s.intro, image: s.image, publisher: { '@id': ORG_ID } } })) }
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
- [Full text for LLMs](${BASE}llms-full.txt): the whole home page, every site and the FAQ in one file
- [Sitemap index](${BASE}sitemap.xml)
- [robots.txt](${BASE}robots.txt): all crawlers, including AI crawlers, are allowed across the whole host.
`);

writeFileSync(p('llms-full.txt'), `# akventurecorp.github.io: An Observatory for the Near Future (full text)

> ${strip(html.match(/<p[^>]*id="summary"[^>]*>([\s\S]*?)<\/p>/)[1])}

Publisher: AK Venture Corporation (${BASE}). Updated ${today}. Short index: ${BASE}llms.txt

## In plain terms

${strip(html.match(/<p[^>]*id="plain"[^>]*>([\s\S]*?)<\/p>/)[1]).replace(/^In plain terms /, '')}

## How to read the sky

${[...html.matchAll(/<li class="panel[^"]*"><span class="n mono">([^<]*)<\/span><h3>([^<]*)<\/h3><p>([^<]*)<\/p><\/li>/g)].map(m => `- ${m[1]}: ${m[2]} ${m[3]}`).join('\n')}

## Sites

${SITES.map(s => `### ${s.catalog} ${s.metaphor}: ${s.name}

- URL: ${s.url}
- Designation: ${s.designation}
- Image: ${s.line}
- Topics: ${(s.tags || []).join(', ')}
${s.llms ? `- Summary for LLMs: ${s.llms}\n` : ''}${s.repo ? `- Source: ${s.repo}\n` : ''}
${s.intro}`).join('\n\n')}

## Questions from visitors

${FAQ.map(f => `### ${f.q}\n\n${f.a}`).join('\n\n')}
`);
writeFileSync(p('sitemap-root.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${[[BASE, 'monthly', '0.6'], [BASE + 'llms.txt', null, '0.3'], [BASE + 'llms-full.txt', null, '0.3']].map(([u, f, pr]) => `  <url>\n    <loc>${u}</loc>\n    <lastmod>${today}</lastmod>\n${f ? `    <changefreq>${f}</changefreq>\n` : ''}    <priority>${pr}</priority>\n  </url>`).join('\n')}
</urlset>
`);

const maps = [BASE + 'sitemap-root.xml', ...SITES.filter(s => s.sitemap).map(s => s.sitemap)];
writeFileSync(p('sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${maps.map(m => `  <sitemap>\n    <loc>${m}</loc>\n    <lastmod>${today}</lastmod>\n  </sitemap>`).join('\n')}
</sitemapindex>
`);

let robots = readFileSync(p('robots.txt'), 'utf8');
robots = robots.replace(/\(including [^)]*\)/, `(including ${SITES.map(s => s.url.replace(BASE.slice(0, -1), '')).reduce((a, x, i, l) => a + (i ? (i === l.length - 1 ? ' and ' : ', ') : '') + x, '')})`)
  .replace(/(# Sitemap index[^\n]*\n)[\s\S]*$/, (_, h) => h + [BASE + 'sitemap.xml', ...maps].map(m => `Sitemap: ${m}`).join('\n') + '\n');
writeFileSync(p('robots.txt'), robots);
console.log(`built ${SITES.length} sites: ${SITES.map(s => s.id).join(', ')}`);
