import { cpSync, mkdirSync, rmSync, writeFileSync, readFileSync, readdirSync } from 'node:fs'
import { resolve, relative, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { zipSync } from 'fflate'
import { home, pricing } from '../templates/marketing.mjs'
import { read, header, escape, snippet } from '../templates/ui.mjs'
import { guides, renderGuide } from '../templates/docs.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
export function build(output = resolve(root, 'dist'), url = process.env.SITE_URL) {
  const site = new URL(url || 'https://go-lane.github.io/site/')
  if (
    !['https:', 'http:'].includes(site.protocol) ||
    site.username ||
    site.password ||
    site.search ||
    site.hash
  )
    throw Error('SITE_URL needs an HTTP(S) origin and optional path')
  site.pathname = site.pathname.replace(/\/*$/, '/')
  const save = (path, data) => {
    const file = resolve(output, path)
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, data)
  }
  const index = []
  const pages = [
    {
      area: 'home',
      path: '',
      title: 'Lane — Self-hosted issues, docs and code review',
      description:
        'Plan the work. Keep the data. Give people and AI agents one queue for issues, collaborative docs, and human review on infrastructure you control.',
      body: home(),
    },
    {
      area: 'pricing',
      path: 'pricing/',
      title: 'Pricing · Lane',
      description:
        'The self-hosted Lane license fee is $0 at any team size. Estimate your license cost and read the installation guide.',
      body: pricing(),
    },
    ...guides.map((g) => renderGuide(g, index)),
  ]
  rmSync(output, { recursive: true, force: true })
  cpSync('public', output, { recursive: true })
  save('examples/lane-kind.sh', '#!/usr/bin/env bash\n' + snippet('kind.sh') + '\n')
  const assets = {
    'plex.woff2': '@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2',
    'OFL-Plex.txt': '@fontsource/ibm-plex-mono/LICENSE',
    'lucide-license.txt': 'lucide-static/LICENSE',
  }
  for (const [file, dep] of Object.entries(assets))
    cpSync('node_modules/' + dep, resolve(output, 'assets', file))
  const files = {}
  for (const { area, path, title, description, body } of pages) {
    const base = '../'.repeat(path.split('/').length - 1) || './'
    const canonical = new URL(path, site).href
    const html = `<!doctype html>
<html lang="en" data-root="${base}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#090a0c">
<title>${escape(title)}</title>
<meta name="description" content="${escape(description)}">
<link rel="canonical" href="${escape(canonical)}">
<meta property="og:url" content="${escape(canonical)}">
<meta property="og:site_name" content="Lane">
<meta property="og:type" content="website">
<meta property="og:title" content="${escape(title)}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:image" content="${escape(site.href)}assets/social-card.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="~/assets/favicon.svg">
<link rel="preload" as="font" type="font/woff2" href="~/assets/inter.woff2" crossorigin>
<link rel="stylesheet" href="~/styles.css">
${area === 'docs' ? '<link rel="stylesheet" href="~/docs.css">' : ''}
<script src="~/site.js" defer></script>
</head>
<body class="${area}-page">
<a class="skip" href="#main">Skip to content</a>
${header(area)}
${body}
<span role="status" class="notice"></span>
</body>
</html>`.replaceAll('~/', base)
    save(path + 'index.html', html)
  }
  save('search.json', JSON.stringify(index))
  save('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${site.href}sitemap.xml\n`)
  save(
    'sitemap.xml',
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${pages.map(({ path }) => `<url><loc>${escape(site.href + path)}</loc></url>`).join('\n')}\n</urlset>\n`,
  )
  // Bundle every destination needed by the internal copy. Avoid a recursive zip link.
  for (const entry of readdirSync(output, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue
    const path = resolve(entry.parentPath || entry.path, entry.name)
    const name = relative(output, path).replaceAll('\\', '/')
    if (['robots.txt', 'sitemap.xml'].includes(name)) continue
    files[name] = name.endsWith('.html')
      ? Buffer.from(
          read(path)
            .replace(/^.*(?:rel="canonical"|property="og:).*$/gm, '')
            .replace(
              /<a [^>]*href="[^"]*lane-docs.zip"[^>]*>.*?<\/a>/g,
              '<span>Offline edition</span>',
            ),
        )
      : readFileSync(path)
  }
  files['serve.mjs'] = readFileSync('scripts/serve.mjs')
  files['README.txt'] = Buffer.from(
    'Run node serve.mjs . with Node 20+ and open http://127.0.0.1:4173/docs/ or serve this directory from an internal static web server. External reference links require connectivity.',
  )
  save('lane-docs.zip', zipSync(files, { level: 6 }))
  console.log(`Built ${pages.length} pages and offline archive at ${output} (${site.href})`)
}
if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) build()
