import { Marked } from 'marked'
import { read, expand, icon, escape, block, release, routeList, arrow } from './ui.mjs'
const navigation = JSON.parse(read('content/navigation.json'))
export const guides = Object.entries(navigation).flatMap(([section, items]) =>
  items.map(([id, name, sym, keywords = '']) => ({
    section,
    id,
    name,
    sym,
    keywords,
    path: 'docs/' + (id ? id + '/' : ''),
  })),
)

const link = (guide, current) =>
  `<a href="~/${guide.path}" ${current ? 'aria-current="page"' : ''}>${icon(guide.sym)}${guide.name}</a>`
function sidebar(guide) {
  return `<aside class="side">
    <button class="guide-toggle" aria-expanded="false" aria-controls="guides">${icon('panel-left')} Guides <span>${guide.name}</span> ${icon('chevron-down')}</button>
    <nav id="guides" aria-label="Documentation">${Object.keys(navigation)
      .map(
        (title) =>
          `<h2>${title}</h2>${guides
            .filter((g) => g.section === title)
            .map((g) => link(g, guide === g))
            .join('')}`,
      )
      .join('')}
      <a class="download" data-download href="~/lane-docs.zip" download>${icon('download')}Download offline docs</a>
    </nav></aside>`
}
function pager(guide) {
  const index = guides.indexOf(guide)
  const page = (g, dir) =>
    g ? `<a href="~/${g.path}"><span>${dir}</span>${g.name} ${arrow}</a>` : '<span></span>'
  return `<nav class="pager" aria-label="Adjacent pages">${page(guides[index - 1], 'Previous')}${page(guides[index + 1], 'Next')}</nav>`
}
const search = `<dialog class="search" aria-label="Search documentation">
  <div class="search-field">${icon('search')}<input type="text" inputmode="search" id="find" aria-label="Search documentation" placeholder="Search all guides…" autocomplete="off" autofocus>
  <button type="button" class="icon-button close" aria-label="Close search">${icon('x')}</button></div>
  <div class="results"></div><div class="search-hint"><span role="status"></span> <span>↑ ↓ &nbsp; Navigate &nbsp; ↵ &nbsp; Open</span></div>
</dialog>`
export function renderGuide(guide, index) {
  const md = expand(read('content/' + (guide.id || 'overview') + '.md')).trim()
  const [first, , description] = md.split('\n')
  if (!first.startsWith('# ') || !description)
    throw Error('Expected a title and summary in ' + guide.id)
  const title = first.slice(2)
  const sections = []
  const parser = new Marked({
    renderer: {
      heading({ tokens, depth, text }) {
        const label = this.parser.parseInline(tokens)
        if (depth === 1) return `<h1>${label}</h1>`
        const id = text
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-|-$/g, '')
        sections.push({ id, depth, text })
        return `<h${depth} id="${id}"><a href="#${id}" class="heading-link">${label}${icon('link')}</a></h${depth}>`
      },
      code({ text, lang }) {
        return block(text, lang)
      },
    },
  })
  const article = parser
    .parse(md)
    .replaceAll('<p>[routes]</p>', routeList())
    .replaceAll('<table>', '<div class="table-wrap" tabindex="0"><table>')
    .replaceAll('</table>', '</table></div>')
  const chunks = md.split(/^#{2,3} .*$/m)
  chunks.forEach((body, i) => {
    const section = sections[i - 1]
    index.push({
      guide: guide.name,
      keywords: section ? '' : guide.keywords,
      title: section?.text || title,
      href: guide.path + (section ? '#' + section.id : ''),
      text: (i ? body : description)
        .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
        .replace(/[\x60#*>[\]]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim(),
    })
  })
  const toc = sections
    .filter((h) => h.depth === 2)
    .map(({ id, text }) => `<a href="#${id}">${escape(text)}</a>`)
    .join('')
  return {
    path: guide.path,
    title: title + ' · Lane Docs',
    description,
    area: 'docs',
    body: `
  <div class="wrap manual">
    ${sidebar(guide)}
    <main id="main" class="reader">
      <div class="crumb">${guide.section}<span>/</span> <a href="~/docs/release/">v${release.version}</a></div>
      <article>${article}</article>${pager(guide)}
    </main>
    <nav class="toc" aria-label="On this page"><strong>On this page</strong>${toc}<a href="#main">${icon('arrow-up')}Back to top</a></nav>
  </div>${search}`,
  }
}
