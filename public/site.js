const one = (selector) => document.querySelector(selector)
const all = (selector) => Array.from(document.querySelectorAll(selector))
const root = new URL(document.documentElement.dataset.root, location.href)

for (const toggle of all('button[aria-controls][aria-expanded]')) {
  const links = document.getElementById(toggle.getAttribute('aria-controls'))
  const show = (open) => {
    toggle.setAttribute('aria-expanded', String(open))
    links.classList.toggle('open', open)
  }
  toggle.onclick = (event) => {
    const open = !links.classList.contains('open')
    show(open)
    if (open && !event.detail) links.querySelector('a')?.focus()
  }
  document.addEventListener('click', (event) => {
    if (!toggle.contains(event.target)) show(false)
  })
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && links.classList.contains('open')) {
      show(false)
      toggle.focus()
    }
  })
  links.addEventListener('focusout', (event) => {
    if (
      event.relatedTarget &&
      !links.contains(event.relatedTarget) &&
      event.relatedTarget !== toggle
    )
      show(false)
  })
}
for (const modal of all('dialog')) {
  modal.querySelector('.close').onclick = () => modal.close()
  modal.addEventListener('click', (event) => {
    if (event.target === modal) modal.close()
  })
}
let messageTimer
function announce(text) {
  clearTimeout(messageTimer)
  one('.notice').textContent = text
  messageTimer = setTimeout(() => (one('.notice').textContent = ''), 2100)
}
for (const button of all('.copy')) {
  button.onclick = async () => {
    const code = button.parentElement.closest('.code-block,.command').querySelector('code')
    try {
      await navigator.clipboard.writeText(code.textContent)
    } catch {
      // Intranet HTTP can lack the async clipboard. Leave code selected if copying is denied.
      const selection = getSelection(),
        range = document.createRange()
      range.selectNodeContents(code)
      selection.removeAllRanges()
      selection.addRange(range)
      if (!document.execCommand?.('copy'))
        return announce('Code selected. Press Ctrl or ⌘ + C to copy.')
      selection.removeAllRanges()
    }
    button.classList.add('copied')
    announce('Copied to clipboard')
    setTimeout(() => button.classList.remove('copied'), 1800)
  }
}

const size = one('#size')
if (size) {
  size.oninput = () => {
    const count = Number(size.value)
    const text = count.toLocaleString('en-US') + (count === 1 ? ' person' : ' people')
    size.setAttribute('aria-valuetext', text)
    one('#count').value = text
    size.style.setProperty('--amount', ((count - size.min) / (size.max - size.min)) * 100 + '%')
  }
  size.oninput()
}

if (one('.tour')) {
  const tabs = all('[role=tab]')
  const slides = all('.slide')
  const viewer = one('.viewer'),
    body = one('.viewer-body')
  let current = 0
  function zoomedView() {
    const picture = slides[current].querySelector('picture').cloneNode(true)
    const img = picture.querySelector('img')
    img.loading = 'eager'
    body.replaceChildren(picture)
    body.scrollTo(0, 0)
    img.onclick = (event) => {
      const scale = event.offsetX / img.clientWidth,
        height = event.offsetY / img.clientHeight
      img.classList.toggle('zoom')
      body.scrollTo(
        scale * img.clientWidth - body.clientWidth / 2,
        height * img.clientHeight - body.clientHeight / 2,
      )
    }
  }
  function select(index, focus = false) {
    current = (index + tabs.length) % tabs.length
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(current === i))
      tab.tabIndex = current === i ? 0 : -1
      slides[i].hidden = i !== current
    })
    one('.stepper span').textContent = `${current + 1} / ${tabs.length}`
    if (focus) tabs[current].focus()
    if (viewer.open) zoomedView()
  }
  function keys(event) {
    const index = {
      ArrowLeft: current - 1,
      ArrowRight: current + 1,
      Home: 0,
      End: tabs.length - 1,
    }[event.key]
    if (index !== undefined && !body.querySelector('.zoom')) {
      event.preventDefault()
      select(index, !viewer.open)
    }
  }
  tabs.forEach(
    (tab, i) =>
      (tab.onclick = () => {
        select(i)
        const tour = one('.tour')
        if (tour.getBoundingClientRect().top > innerHeight * 0.28)
          tour.scrollIntoView({
            block: 'start',
            behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
          })
      }),
  )
  one('.tabs').onkeydown = viewer.onkeydown = keys
  viewer.onclose = () => body.replaceChildren()
  for (const button of all('[data-move]'))
    button.onclick = () => select(current + Number(button.dataset.move))
  for (const button of all('.expand,.capture'))
    button.onclick = () => {
      zoomedView()
      viewer.showModal()
    }
}

const search = one('.search')
if (search) {
  const input = one('#find'),
    results = one('.results'),
    status = one('.search-hint [role=status]')
  let data,
    active = 0
  const normalize = (text) => text.toLowerCase().replace(/[-_]/g, ' ')
  function highlight(i) {
    const rows = Array.from(results.children)
    if (!rows.length) return
    active = (i + rows.length) % rows.length
    rows.forEach((r, n) => r.classList.toggle('chosen', active === n))
    rows[active].scrollIntoView({ block: 'nearest' })
    status.textContent = rows.length + ' matches · ' + rows[active].firstChild.textContent
  }
  function filter() {
    if (!data) return
    const terms = normalize(input.value.trim()).split(/\s+/).filter(Boolean)
    const matches = data
      .map((row) => {
        const title = normalize(row.title),
          guide = normalize(row.guide),
          keywords = normalize(row.keywords),
          body = normalize(row.text)
        const score = terms.length
          ? terms.reduce(
              (s, t) =>
                s +
                (title.includes(t)
                  ? 10
                  : keywords.includes(t)
                    ? 7
                    : guide.includes(t)
                      ? 5
                      : body.includes(t)
                        ? 1
                        : -Infinity),
              0,
            )
          : Number(!row.href.includes('#'))
        return { row, score }
      })
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 18)
    results.replaceChildren()
    for (const { row } of matches) {
      const link = document.createElement('a'),
        title = document.createElement('strong'),
        excerpt = document.createElement('span')
      link.href = new URL(row.href, root)
      title.textContent = row.title
      const from = Math.max(0, normalize(row.text).indexOf(terms[0]) - 28)
      excerpt.textContent =
        (row.href.includes('#') ? row.guide + ' · ' : '') +
        (from ? '…' : '') +
        row.text.slice(from, from + 110)
      link.append(title, excerpt)
      link.onclick = () => search.close()
      results.append(link)
    }
    if (matches.length) highlight(0)
    else status.textContent = 'No results. Try a shorter search.'
  }
  async function openSearch() {
    if (search.open) return
    search.showModal()
    input.select()
    if (!data) {
      status.textContent = 'Loading local index…'
      try {
        data = await (await fetch(new URL('search.json', root))).json()
      } catch {
        status.textContent = 'Search unavailable. Browse the guide menu.'
        return
      }
    }
    filter()
  }
  one('.search-open').onclick = openSearch
  input.oninput = filter
  input.onkeydown = (e) => {
    if (e.key === 'Escape') {
      e.preventDefault()
      search.close()
      return
    }
    if (e.key === 'Enter') results.children[active]?.click()
    if (['ArrowUp', 'ArrowDown'].includes(e.key)) {
      e.preventDefault()
      highlight(active + (e.key === 'ArrowUp' ? -1 : 1))
    }
  }
  document.addEventListener('keydown', (e) => {
    if (!search.open && (e.key === '/' || ((e.ctrlKey || e.metaKey) && e.key === 'k'))) {
      e.preventDefault()
      openSearch()
    }
  })
  const headings = all('article h2')
  const toc = all('.toc a')
  function updateToc() {
    let match = headings.findLastIndex((h) => h.getBoundingClientRect().top < 140)
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 1)
      match = headings.length - 1
    toc.forEach((link, i) => link.classList.toggle('current', i === match))
  }
  window.addEventListener('scroll', updateToc, { passive: true })
  updateToc()
}
