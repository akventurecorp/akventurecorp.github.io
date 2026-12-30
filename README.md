# akventurecorp.github.io

Root GitHub Pages site for the `akventurecorp` organization: https://akventurecorp.github.io/

Crawlers only read `robots.txt` (and look for `llms.txt` and `sitemap.xml`) at the host root, so the files here cover every project site under this host.

| File | Purpose |
| --- | --- |
| `index.html` | Small directory page listing the sites, with canonical, meta and JSON-LD (`WebSite` + `ItemList`). |
| `robots.txt` | Allows all crawlers, with explicit groups for AI crawlers, and lists every sitemap. |
| `sitemap.xml` | Sitemap index pointing to each project site's `sitemap.xml` and to `sitemap-root.xml`. |
| `sitemap-root.xml` | URLs of the root site itself. |
| `llms.txt` | Root index for LLMs, linking to each site's own `llms.txt`. |

## Sites

- [Grounded 2027](https://akventurecorp.github.io/grounded2027/): repo [grounded2027](https://github.com/akventurecorp/grounded2027)
- [The 2027 Race: Oscars 2027 Predictions](https://akventurecorp.github.io/oscars/): repo [oscars](https://github.com/akventurecorp/oscars)

When a new Pages project is added, add it to `index.html` (list and JSON-LD), `sitemap.xml`, `robots.txt` and `llms.txt`. If it has no sitemap of its own, list its URL in `sitemap-root.xml`.
