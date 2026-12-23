import assert from 'node:assert/strict'
import { once } from 'node:events'
import { chromium } from 'playwright'
import { readFileSync, mkdirSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import { unzipSync } from 'fflate'
import { build } from './build.mjs'
import { server } from './serve.mjs'
import { guides } from '../templates/docs.mjs'
import { snippet } from '../templates/ui.mjs'

const scratch = mkdtempSync(join(tmpdir(), 'lane-preview-'))
const errors = []
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || undefined })
const screenshots = '.local/qa'
mkdirSync(screenshots, { recursive: true })
const routes = ['', 'pricing/', ...guides.map((g) => g.path)]
async function audit(page, label) {
  await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })
  const report = await page.evaluate(async () => {
    const { violations } = await window.axe.run(document, {
      runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
    })
    return violations.map((v) => [
      v.id,
      v.nodes.slice(0, 3).map((n) => n.target + ': ' + n.failureSummary),
    ])
  })
  if (report.length) errors.push([label, report])
}
async function exercise(base, offline = false) {
  const dir = join(scratch, 'web')
  if (offline) {
    const zip = unzipSync(readFileSync(join(dir, 'lane-docs.zip')))
    rmSync(dir, { recursive: true, force: true })
    for (const [file, bytes] of Object.entries(zip)) {
      const out = join(dir, file)
      mkdirSync(dirname(out), { recursive: true })
      writeFileSync(out, bytes)
    }
  } else build(dir, 'https://example.org' + base)
  const app = server(dir, base).listen(0, '127.0.0.1')
  await once(app, 'listening')
  const origin = `http://127.0.0.1:${app.address().port}`,
    url = origin + base
  const context = await browser.newContext({
    permissions: ['clipboard-write', 'clipboard-read'],
    reducedMotion: 'reduce',
  })
  try {
    await context.route('**/*', (route) => {
      if (new URL(route.request().url()).origin === origin) return route.continue()
      errors.push('External asset attempted: ' + route.request().url())
      return route.abort()
    })
    const page = await context.newPage()
    page.setDefaultTimeout(7000)
    page.on('pageerror', (err) => errors.push(err.message))
    page.on('response', (r) => {
      if (r.status() >= 400) errors.push([r.url(), r.status()])
    })
    const view = (width, height = 900) => page.setViewportSize({ width, height })
    const go = async (path) => {
      const resp = await page.goto(url + path)
      assert.equal(resp.status(), 200)
      await page.evaluate(() => document.fonts.ready)
    }
    const checkWidth = async () => {
      const width = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
      if (width > 1) errors.push([page.url(), page.viewportSize().width, width])
    }
    const key = (k) => page.keyboard.press(k)
    const loc = (s) => page.locator(s)
    const screenshot = (name) =>
      page.screenshot({
        path: join(screenshots, name + '.png'),
        fullPage: true,
        animations: 'disabled',
      })
    if (base === '/') {
      for (const [width, height] of [
        [1440, 1000],
        [390, 844],
      ]) {
        await view(width, height)
        for (const route of routes) {
          await go(route)
          await checkWidth()
          if (['', 'pricing/', 'docs/', 'docs/keycloak/', 'docs/local/', 'docs/kubernetes/'].includes(route)) {
            const name =
              (route.replaceAll('/', '-').slice(0, -1) || 'home') +
              (width === 390 ? '-mobile' : '-desktop')
            await screenshot(name)
          }
          await audit(page, route + width)
        }
      }
      for (const width of [320, 375, 650, 700, 760, 768, 900, 1024, 1280, 1920]) {
        await view(width)
        for (const path of ['', 'docs/', 'docs/keycloak/', 'docs/local/', 'docs/kubernetes/', 'docs/postgresql/', 'pricing/']) {
          await go(path)
          await checkWidth()
        }
      }
      console.log('Checked all pages at desktop and phone sizes plus responsive boundaries.')
    }
    await view(1440)
    await go('')
    await key('Tab')
    assert(await loc('.skip').evaluate((el) => el === document.activeElement))
    assert.equal(
      await loc('.star')
        .first()
        .evaluate((el) => getComputedStyle(el).animationName),
      'none',
    )
    await loc('#tab-board').focus()
    for (const [k, id] of [
      ['ArrowRight', 'docs'],
      ['ArrowRight', 'work'],
      ['ArrowRight', 'git'],
      ['End', 'approved'],
      ['ArrowRight', 'board'],
      ['ArrowLeft', 'approved'],
      ['Home', 'board'],
    ]) {
      await key(k)
      assert.equal(await loc('[role=tab][aria-selected=true]').getAttribute('id'), 'tab-' + id)
      const img = loc('.slide:visible img')
      await img.evaluate((el) => el.decode())
      assert.equal(await img.evaluate((el) => el.naturalWidth), 2880)
    }
    await loc('#tab-git').click()
    await loc('.expand').click()
    await key('ArrowRight')
    await loc('.viewer img').evaluate((el) => el.decode())
    assert((await loc('.viewer img').getAttribute('src')).includes('approved'))
    await loc('.viewer img').click()
    assert(await loc('.viewer img.zoom').count())
    await key('Escape')
    assert(!(await loc('.viewer').isVisible()))
    await loc('.stepper [data-move="1"]').click()
    assert(await loc('#step-board').isVisible())
    await loc('.command button').click()
    await loc('.copied').waitFor()
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), snippet('tour.sh'))
    await go('pricing/')
    await loc('#size').focus()
    for (const [k, count] of [
      ['Home', '1 person'],
      ['End', '1,000 people'],
      ['ArrowLeft', '999 people'],
    ]) {
      await key(k)
      assert.equal(await loc('#count').textContent(), count)
      assert.equal(await loc('.total strong').textContent(), '$0')
    }
    await go('docs/')
    await key('/')
    await loc('#find').fill('Keycloak')
    await loc('.results a').first().waitFor()
    await key('ArrowDown')
    await key('ArrowUp')
    assert((await loc('.chosen').getAttribute('href')).includes('/docs/keycloak/'))
    if (base === '/') await audit(page, 'search')
    await key('Enter')
    await page.waitForURL(url + 'docs/keycloak/')
    await loc('#configure-lane a').click()
    await page.reload()
    assert.equal(new URL(page.url()).hash, '#configure-lane')
    const top = await loc('#configure-lane').evaluate((el) => el.getBoundingClientRect().top)
    assert(top >= 70 && top < 250, 'Deep link scroll ' + top)
    for (const width of [1440, 390]) {
      await view(width)
      await go('docs/local/')
      for (const [i, name] of ['tour.sh', 'compose.sh', 'local-admin.sh'].entries()) {
        const block = loc('article .code-block').nth(i)
        assert(await block.locator('pre').evaluate((pre) => pre.scrollWidth <= pre.clientWidth))
        await block.locator('.copy').click()
        await block.locator('.copied').waitFor()
        assert.equal(await page.evaluate(() => navigator.clipboard.readText()), snippet(name))
      }
      await go('docs/kubernetes/')
      const install = loc('article .code-block').first()
      assert(await install.locator('pre').evaluate((pre) => pre.scrollWidth <= pre.clientWidth))
      await install.locator('.copy').click()
      await install.locator('.copied').waitFor()
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), snippet('helm.sh'))
      const admin = loc('article .code-block').nth(1)
      await admin.locator('.copy').click()
      await admin.locator('.copied').waitFor()
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), snippet('admin.sh'))
    }
    await view(1440)
    if (!offline) {
      await go('docs/disconnected/#offline-docs')
      const [download] = await Promise.all([
        page.waitForEvent('download'),
        loc('.download-link').click(),
      ])
      assert.equal(download.suggestedFilename(), 'lane-docs.zip')
      assert.equal(await download.failure(), null)
    }
    await view(390, 844)
    await go('')
    for (const tab of await loc('[role=tab]').all()) {
      await tab.click()
      const img = loc('.slide:visible img')
      await img.evaluate((el) => el.decode())
      assert.equal(await img.evaluate((el) => el.naturalWidth), 828)
      await checkWidth()
    }
    await loc('.toggle-nav').click()
    await key('Escape')
    assert(!(await loc('.main-nav').isVisible()))
    await loc('.toggle-nav').click()
    await loc('.main-nav a').filter({ hasText: 'Docs' }).click()
    await loc('.guide-toggle').click()
    assert(await loc('#guides').isVisible())
    await loc('#guides a[href$="keycloak/"]').click()
    await loc('.search-open').click()
    await loc('#find').fill('verify-full')
    await loc('.chosen').waitFor()
    await key('Escape')
    assert(!(await loc('.search').isVisible()))
    console.log(
      'Passed navigation, search, tour, zoom, keyboard, pricing, copy and deep links at ' + base,
    )
  } finally {
    await context.close()
    app.close()
  }
}
try {
  await exercise('/')
  await exercise('/site/')
  await exercise('/offline/', true)
} finally {
  await browser.close()
  rmSync(scratch, { recursive: true, force: true })
  if (errors.length) console.error(JSON.stringify(errors.slice(0, 4), null, 2))
}
assert.equal(errors.length, 0, 'Audit or browser errors')
console.log('No external assets requested or tested axe violations found.')
