import { readFileSync } from 'node:fs'
import hljs from 'highlight.js/lib/core'
import bash from 'highlight.js/lib/languages/bash'
import yaml from 'highlight.js/lib/languages/yaml'
import sql from 'highlight.js/lib/languages/sql'

for (const [name, lang] of Object.entries({ bash, yaml, sql })) hljs.registerLanguage(name, lang)
export const read = (file) => readFileSync(file, 'utf8')
export const escape = (str) =>
  str
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
export const release = JSON.parse(read('content/release.json'))
release.sourceURL = `https://github.com/${release.repository}`
release.releaseURL = `${release.sourceURL}/releases/tag/v${release.version}`
release.downloadURL = `${release.sourceURL}/releases/download/v${release.version}`
release.imageRepo = `ghcr.io/${release.repository}/server`
release.chartRef = `oci://ghcr.io/${release.repository}/charts/lane`
export const snippet = (name) => expand(read('content/snippets/' + name).trimEnd())
export const expand = (text) =>
  text.replace(/\{\{([\w.-]+)\}\}/g, (_, name) => {
    if (name.includes('.')) return snippet(name)
    if (!Object.hasOwn(release, name)) throw Error('Unknown release key ' + name)
    return release[name]
  })

const icons = new Map()
export function icon(name) {
  if (!icons.has(name)) {
    const svg = read('node_modules/lucide-static/icons/' + name + '.svg')
    icons.set(
      name,
      svg
        .slice(svg.indexOf('<svg'))
        .replace(/class="[^"]+"/, 'class="icon" aria-hidden="true"')
        .replace(/\s+/g, ' ')
        .trim(),
    )
  }
  return icons.get(name)
}
export const arrow = icon('arrow-right')
export const wordmark = `<a class="wordmark" href="~/" aria-label="Lane home"><img width="34" height="34" src="~/assets/lane-mark.svg" alt="">Lane</a>`
export const routes = [
  [
    'container',
    'local',
    'Try Lane locally',
    'Run a disposable tour or keep your work with Docker Compose.',
  ],
  [
    'ship-wheel',
    'kubernetes',
    'Deploy to Kubernetes',
    'Install Lane with Helm and an existing PostgreSQL database.',
  ],
  [
    'network',
    'disconnected',
    'Plan a disconnected install',
    'Check network needs and stage a verified transfer.',
  ],
]
export const routeList = (compact = false) =>
  `<div class="routes ${compact ? 'compact' : ''}">${routes.map(([sym, path, name, detail]) => `<a href="~/docs/${path}/">${icon(sym)}<span><strong>${name}</strong>${compact ? '' : detail}</span>${arrow}</a>`).join('')}</div>`
export const copyButton = `<button class="icon-button copy" type="button" aria-label="Copy code" title="Copy code">${icon('copy')}${icon('check')}</button>`
export function block(text, lang = '') {
  if (lang === 'bash' && !text.includes('\n')) {
    // Keep flags like --version together when the command wraps on a phone.
    const line = escape(text).replace(/(^|\s)(--?[\w-]+)/g, '$1<span>$2</span>')
    return `<div class="code-block shell-line">${copyButton}<pre><code>${line}</code></pre></div>`
  }
  const code = hljs.getLanguage(lang)
    ? hljs.highlight(text, { language: lang }).value
    : escape(text)
  return `<div class="code-block"><div class="code-label"><span>${escape(lang || 'text')}</span>${copyButton}</div><pre tabindex="0"><code>${code}</code></pre></div>`
}
export function header(area) {
  const docs = area === 'docs'
  const link = (url, name, current) =>
    `<a href="~/${url}"${area === current ? ' aria-current="page"' : ''}>${name}</a>`
  return `<header class="mast"><div class="wrap bar">
    ${wordmark}${docs ? '<a class="docs-logo" href="~/docs/">Docs</a>' : ''}
    <nav class="main-nav" aria-label="Main" id="navigation">
      ${link('#tour', 'Product tour')}${docs ? link('docs/release/', 'Release status') : link('docs/', 'Docs', 'docs')}${link('pricing/', 'Pricing', 'pricing')}<a href="${release.sourceURL}">GitHub</a>
    </nav>
    ${
      docs
        ? `<button class="search-open" aria-label="Search docs" aria-keyshortcuts="/">${icon('search')}<span>Search docs</span><kbd aria-hidden="true">/</kbd></button>`
        : `<a class="license" href="~/license.txt">${icon('scale')}Apache-2.0</a><a class="button quick" href="~/docs/local/">${icon('terminal')}Quickstart</a>`
    }
    <button class="icon-button toggle-nav" aria-label="Menu" aria-expanded="false" aria-controls="navigation">${icon('menu')}${icon('x')}</button>
  </div></header>`
}
export const footer = `<footer><div class="wrap foot">${wordmark}<span>Self-hosted · <a href="~/license.txt">Apache-2.0</a></span>
<nav aria-label="Footer"><a href="${release.sourceURL}">GitHub</a><a href="~/docs/">Docs</a><a href="~/docs/release/">Release status</a><a href="~/pricing/">Pricing</a><a href="~/docs/disconnected/#offline-docs">Offline docs</a><a href="https://lane.d0s.dev/" title="Maintainers’ workspace">Team sign-in</a></nav>
</div></footer>`
