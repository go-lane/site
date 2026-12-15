// Export the site's own artwork and type through Chromium.
import { once } from 'node:events'
import { chromium } from 'playwright'
import { server } from './serve.mjs'
const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || undefined })
const app = server('dist').listen(0, '127.0.0.1')
try {
  await once(app, 'listening')
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    reducedMotion: 'reduce',
  })
  await page.goto('http://127.0.0.1:' + app.address().port)
  await page.evaluate(() => {
    const hero = document.querySelector('.hero')
    const wordmark = document.querySelector('.wordmark')
    hero.querySelector('.hero-text').prepend(wordmark)
    hero.querySelector('.actions').remove()
    hero.querySelector('p').textContent = 'Self-hosted issues, docs, and code review.'
    document.body.replaceChildren(hero)
  })
  await page.addStyleTag({
    content: `
    .hero{height:630px}
    .hero-inner{padding:95px 0;width:1080px}
    .hero .landscape{width:930px;top:355px;right:-65px;mask-image:linear-gradient(to right,transparent 26%,black 47%)}
    .hero h1{font-size:84px;margin-top:77px}
    .wordmark{font-size:40px;gap:12px}
    .wordmark img{height:48px;width:48px}
    .hero p{font-size:27px;margin-top:32px;max-width:415px;line-height:1.4}
  `,
  })
  await page.evaluate(() => document.fonts.ready)
  await page.screenshot({ path: 'public/assets/social-card.png' })
} finally {
  app.close()
  await browser.close()
}
