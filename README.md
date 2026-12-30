# akventurecorp.github.io

Root GitHub Pages site for the `akventurecorp` organization: https://akventurecorp.github.io/

The home page is **An Observatory for the Near Future**: the domain is a night sky, and each sub-site is a celestial body in it, introduced with a metaphor name, a one-line image, a plain-language description, its preview image and a Visit link. A generative canvas follows the visitor as they scroll ("tuning the telescope") and stays still for anyone who prefers reduced motion.

Crawlers only read `robots.txt` (and look for `llms.txt` and `sitemap.xml`) at the host root, so the files here cover every project site under this host.

| File | Purpose |
| --- | --- |
| `index.html` | The observatory home page. The `<script id="sky-data">` array is the single list of sub-sites. |
| `tools/build.mjs` | Bakes the sky-data and faq-data arrays into the page's static HTML (sites, FAQ, footer "More from the observatory") and JSON-LD (`Organization`, `WebSite`, `WebPage` with `speakable`, `BreadcrumbList`, `ItemList`, `FAQPage`), and regenerates `llms.txt`, `llms-full.txt`, `sitemap-root.xml`, `sitemap.xml` and the sitemap lines of `robots.txt`. |
| `robots.txt` | Allows all crawlers, with explicit groups for AI crawlers, and lists every sitemap. |
| `sitemap.xml` | Sitemap index pointing to `sitemap-root.xml` and each project site's `sitemap.xml`. |
| `sitemap-root.xml` | URLs of the root site itself. |
| `llms.txt`, `llms-full.txt` | Root index for LLMs, linking to each site's own `llms.txt`, and the full text of the home page. |
| `og-image.png`, `favicon.svg`, `logo.png` | Social preview image, icon, and the 512×512 publisher logo. |

## Naming

Page titles carry the year ("Grounded 2027", "Humanoids 2027", "Oscars 2027"); URLs and repo names leave it out (`/grounded/`, `/humanoids/`, `/oscars/`). The old `/grounded2027/` address redirects to `/grounded/` from the `grounded2027` repo.

## Shared publisher identity

Every site in the observatory declares the same publisher in its JSON-LD, so search engines and AI assistants see one family of sites:

```json
{"@type": "Organization", "@id": "https://akventurecorp.github.io/#organization", "name": "AK Venture Corporation", "url": "https://akventurecorp.github.io/"}
```

Each site also has a `BreadcrumbList` (Observatory → site) and a footer "More from the observatory" linking the other sites.

## Sites (bodies in the sky)

- AKV-01 The Twin Star: [Grounded 2027](https://akventurecorp.github.io/grounded/), repo [grounded](https://github.com/akventurecorp/grounded)
- AKV-02 The Contender Cluster: [The 2027 Race: Oscars 2027 Predictions](https://akventurecorp.github.io/oscars/), repo [oscars](https://github.com/akventurecorp/oscars)
- AKV-03 The Mechanical Constellation: [Humanoids 2027](https://akventurecorp.github.io/humanoids/), repo [humanoids](https://github.com/akventurecorp/humanoids)

## Adding a new sub-site

1. Add an entry to the `sky-data` array in `index.html`: `id`, `catalog` (next `AKV-nn`), `designation`, `kind` (`binary`, `cluster`, `constellation`, or anything else for a single star), `color`, `color2`, `sky` position, `metaphor`, `name`, `line`, `intro` (2–4 plain sentences), `short` (one-line summary used in the FAQ), `tags`, `url`, `image`, and optionally `sitemap`, `llms` and `repo`.
2. Add the new site to the other sites' "More from the observatory" footers.
3. Run `node tools/build.mjs` (Node 18+, no dependencies) and commit the changed files.

If the build step is skipped, the page still renders the new entry from the data at runtime, but it will be missing from the raw HTML, JSON-LD, `llms.txt` and sitemaps.
