// Check the destinations rendered by the site without using a maintainer's GitHub login.
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { release } from '../templates/ui.mjs'

const { version, imageRepo, chartRef, sourceURL, downloadURL } = release
const temp = mkdtempSync(join(tmpdir(), 'lane-release-'))
const local = process.argv[2]
const dir = local ? resolve(local) : temp
const checkout = process.argv[3] && resolve(process.argv[3])
const chart = `lane-${version}.tgz`
const archive = `lane-${version}.oci.tar`
const compose = `lane-compose-${version}.tar.gz`
const digestFile = `lane-${version}.digest`
const files = [
  chart,
  archive,
  compose,
  digestFile,
  ...['linux-amd64', 'linux-arm64', 'web'].map((part) => `lane-${part}-${version}.spdx.json`),
]
const hash = (bytes) => createHash('sha256').update(bytes).digest('hex')
const env = {
  PATH: process.env.PATH,
  HOME: temp,
  DOCKER_CONFIG: temp,
  LC_ALL: 'C',
  HELM_REGISTRY_CONFIG: join(temp, 'config.json'),
}
const run = (cmd, ...args) => execFileSync(cmd, args, { env, cwd: dir })
const read = (name) => readFileSync(join(dir, name))
async function get(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(120000) })
  assert.equal(
    response.status,
    200,
    'Anonymous request failed for ' + url + ' (' + response.status + ')',
  )
  return Buffer.from(await response.arrayBuffer())
}

try {
  if (!local || checkout) {
    const source = async (path) =>
      checkout
        ? readFileSync(join(checkout, path), 'utf8')
        : (await get(`${sourceURL}/raw/refs/tags/v${version}/${path}`)).toString()
    const quickstart = await source('docker/compose.yaml')
    assert(quickstart.includes(`image: ${imageRepo}:${version}-local`))
    assert(quickstart.includes('command: ["persistent"]'))
    assert(quickstart.includes('lane-data:/data'))
    const readme = await source('README.md')
    assert(readme.includes(`docker run --rm -p 127.0.0.1:8090:8080 ${imageRepo}:${version}-local`))
  }
  if (!local) {
    await get(sourceURL + '/tree/v' + version)
    for (const name of ['SHA256SUMS', ...files]) {
      writeFileSync(join(dir, name), await get(downloadURL + '/' + name))
    }
  }
  assert.equal(hash(read('SHA256SUMS')), release.sumsSha, 'Published checksum reference differs')
  const sums = read('SHA256SUMS').toString().trim().split('\n')
  assert.equal(sums.length, files.length)
  for (const name of files) {
    assert(sums.includes(hash(read(name)) + '  ' + name), 'Checksum mismatch for ' + name)
  }
  const digest = read(digestFile).toString().trim()
  assert.equal(
    digest,
    'sha256:' + hash(run('skopeo', 'inspect', '--raw', 'oci-archive:' + archive)),
  )
  assert.equal(digest, 'sha256:' + release.imageDigest, 'Published image reference differs')
  const image = imageRepo + '@' + digest
  assert.equal(run('tar', '-xOf', compose, 'lane/LANE_IMAGE').toString().trim(), image)
  assert(run('tar', '-xOf', compose, 'lane/compose.yaml').includes(image))
  const metadata = run('helm', 'show', 'chart', chart).toString()
  for (const field of ['version', 'appVersion']) {
    assert.equal(
      metadata
        .split('\n')
        .find((line) => line.startsWith(field + ': '))
        ?.split(' ')[1]
        .replaceAll('"', ''),
      version,
    )
  }
  const manifests = run('helm', 'template', 'lane', chart).toString()
  assert(manifests.includes('name: "lane-initial-admin-secret"'))
  assert(manifests.includes('name: LANE_INITIAL_ADMIN_PASSWORD'))
  const custom = run('helm', 'template', 'lane', chart, '--set', 'admin.existingSecret=my-lane-admin').toString()
  assert(custom.includes('name: "my-lane-admin"'))
  assert(!custom.includes('name: "lane-initial-admin-secret"'))
  const images = [...manifests.matchAll(/^\s*image: "([^"]+)"/gm)].map((m) => m[1])
  assert(images.length >= 2 && images.every((ref) => ref === image))
  if (!local) {
    const remote = run(
      'skopeo',
      'inspect',
      '--no-creds',
      '--raw',
      'docker://' + imageRepo + ':' + version,
    )
    assert.equal('sha256:' + hash(remote), digest)
    // The tag lookup alone cannot confirm that anonymous nodes can fetch
    // the pinned index, both platform manifests and all of their layers.
    run(
      'skopeo',
      'copy',
      '--src-no-creds',
      '--all',
      '--preserve-digests',
      'docker://' + image,
      'oci:' + join(temp, 'image') + ':lane',
    )
    const localImage = 'docker://' + imageRepo + ':' + version + '-local'
    const index = run('skopeo', 'inspect', '--no-creds', '--raw', localImage)
    const platforms = JSON.parse(index).manifests
      .filter(({ platform }) => platform?.os === 'linux')
      .map(({ platform }) => platform.architecture)
    assert.deepEqual(platforms.sort(), ['amd64', 'arm64'])
    run(
      'skopeo',
      'copy',
      '--src-no-creds',
      '--all',
      '--preserve-digests',
      'docker://' + imageRepo + '@sha256:' + hash(index),
      'oci:' + join(temp, 'quickstart') + ':lane',
    )
    const pulled = mkdtempSync(join(temp, 'helm-'))
    run('helm', 'pull', chartRef, '--version', version, '-d', pulled)
    assert(
      read(chart).equals(readFileSync(join(pulled, chart))),
      'Registry chart differs from release',
    )
  }
  console.log(
    local
      ? 'Local release files match the site.'
      : 'Anonymous release downloads and both OCI packages match.',
    version,
    digest,
  )
} finally {
  rmSync(temp, { recursive: true, force: true })
}
