import assert from 'node:assert/strict'
import { readFileSync, readdirSync, mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { unzipSync } from 'fflate'
import { build } from './build.mjs'
import { guides } from '../templates/docs.mjs'
import { release, snippet } from '../templates/ui.mjs'

const routes = ['', 'pricing/', ...guides.map((page) => page.path)]
const temp = mkdtempSync(join(tmpdir(), 'lane-site-'))
const encoder = new TextDecoder()
function verify(files, base, offline = false) {
  const read = (name) => {
    assert(Object.hasOwn(files, name), 'Missing ' + name)
    return encoder.decode(files[name])
  }
  const origin = new URL(base)
  const validate = (ref, path) => {
    if (ref.startsWith('https://') || ref === 'http://127.0.0.1:8090') return
    const target = new URL(ref, new URL(path, base))
    assert.equal(target.origin, origin.origin, ref)
    assert(target.pathname.startsWith(origin.pathname), path + ' escapes base: ' + ref)
    let file = target.pathname.slice(origin.pathname.length)
    if (!file || file.endsWith('/')) file += 'index.html'
    assert(Object.hasOwn(files, file), path + ' bad link ' + ref)
    if (target.hash)
      assert(
        read(file).includes('id="' + target.hash.slice(1) + '"'),
        path + ' missing target ' + ref,
      )
  }
  for (const path of routes) {
    const html = read(path + 'index.html')
    const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1])
    assert.equal(ids.length, new Set(ids).size, 'Duplicate ID in ' + path)
    assert.equal((html.match(/<h1[ >]/g) || []).length, 1, path + ' needs a single h1')
    assert(
      !/golane\.ai|LANE_API_TOKEN|lane\.d0s\.dev\/(?:work|docs)|\{\{|\bLANE-\d+|\/Users\//.test(
        html,
      ),
      path + ' unexpected metadata or private content',
    )
    if (!offline) {
      assert(html.includes(`rel="canonical" href="${base + path}"`))
      assert(html.includes(`property="og:image" content="${base}assets/social-card.png"`))
      assert(read('sitemap.xml').includes('<loc>' + base + path + '</loc>'))
      assert(read('robots.txt').includes(base + 'sitemap.xml'))
    }
    for (const [, attr, ref] of html.matchAll(/(src|href|srcset)="([^"]+)"/g)) {
      if (attr !== 'href') assert(!/^https?:|^\/\//.test(ref), 'Remote asset ' + ref)
      validate(ref, path)
    }
  }
  for (const name of ['styles.css', 'docs.css']) {
    for (const [, url] of read(name).matchAll(/url\(['"]?([^'")]+)['"]?\)/g)) {
      assert(!url.startsWith('http'))
      validate(url, '')
    }
  }
  for (const entry of JSON.parse(read('search.json'))) validate(entry.href, '')
  for (const digest of [release.sumsSha, release.imageDigest]) {
    assert.match(digest, /^[0-9a-f]{64}$/)
    assert(read('docs/release/index.html').includes(digest))
  }
  const guide = read('docs/local/index.html')
  const demo = `docker run --rm -p 127.0.0.1:8090:8080 ${release.imageRepo}:${release.version}-local`
  assert.equal(snippet('tour.sh'), demo)
  assert(read('index.html').includes(demo))
  assert(guide.replace(/<[^>]+>/g, '').includes(demo))
  assert(guide.includes(`href="${release.sourceURL}/raw/refs/tags/v${release.version}/docker/compose.yaml"`))
  assert(!/tar -|grep -|sha256sums|compose bundle|shasum|scripts\/tour\.sh/i.test(guide + read('index.html')))
  const helm = read('docs/kubernetes/index.html')
  const command = helm.match(/<pre[^>]*><code>(.*?)<\/code>/s)?.[1].replace(/<[^>]+>/g, '')
  assert.equal(command, snippet('helm.sh'))
  assert.equal(command, `helm install lane ${release.chartRef} --version ${release.version} -n lane --wait`)
  assert(!helm.includes('kind create cluster'))
  assert(helm.includes('lane-initial-admin-secret'))
  assert(helm.includes('admin.existingSecret'))
  assert(!helm.includes('LANE_BOOTSTRAP_TOKEN'))
  assert(read('docs/deployment/index.html').includes('id="admin-password"'))
  assert(read('examples/lane-kind.sh').includes('get secret lane-initial-admin-secret'))
  assert(read('examples/lane-kind.sh').includes('kind create cluster'))
  for (const name of [
    `lane-${release.version}.tgz`,
    `lane-${release.version}.oci.tar`,
    `lane-compose-${release.version}.tar.gz`,
    `lane-${release.version}.digest`,
    `lane-linux-amd64-${release.version}.spdx.json`,
    `lane-linux-arm64-${release.version}.spdx.json`,
    `lane-web-${release.version}.spdx.json`,
    'SHA256SUMS',
  ]) {
    assert(read('docs/release/index.html').includes(`href="${release.downloadURL}/${name}"`), name)
  }
  assert(read('index.html').includes('href="https://lane.d0s.dev/"'))
  assert(read('index.html').includes(`href="${release.sourceURL}">View on GitHub`))
  assert(helm.includes(`href="${release.sourceURL}">GitHub`))
  assert(read('docs/local/index.html').includes(`${release.imageRepo}:${release.version}`))
  assert.equal(release.chartRef, 'oci://ghcr.io/go-lane/lane/charts/lane')
  assert.equal(release.imageRepo, 'ghcr.io/go-lane/lane/server')
  assert(read('license.txt').includes('Apache License'))
}
try {
  for (const base of ['https://example.org/', 'https://go-lane.github.io/site/']) {
    const site = join(temp, 'output')
    build(site, base)
    const files = {}
    for (const entry of readdirSync(site, { recursive: true, withFileTypes: true })) {
      if (entry.isFile()) {
        const file = join(entry.parentPath || entry.path, entry.name)
        files[file.slice(site.length + 1).replaceAll('\\', '/')] = readFileSync(file)
      }
    }
    verify(files, base)
    const zip = unzipSync(files['lane-docs.zip'])
    assert(zip['serve.mjs'] && !zip['lane-docs.zip'])
    verify(zip, 'https://intranet.example.org/manual/', true)
  }
  console.log('Passed routes, assets, IDs, anchors, metadata, search links and offline ZIP checks.')
} finally {
  rmSync(temp, { recursive: true, force: true })
}
