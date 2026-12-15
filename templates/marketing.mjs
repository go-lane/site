import { icon, arrow, release, routeList, copyButton, snippet, footer } from './ui.mjs'
import { landscape } from './landscape.mjs'

const steps = [
  [
    'board',
    'Board',
    'columns-3',
    'Northstar’s Team board. TEAM-1 is approved and still in review.',
    'One change, from decision to review.',
    'Follow TEAM-1 through the Northstar sample workspace. Start with the decision in Docs.',
    'project',
    'Create a project',
  ],
  [
    'docs',
    'Docs',
    'file-text',
    'Engineering decision with the linked TEAM-1 issue in the Delivery panel.',
    'A reconnect doubles the count.',
    'Robin records the fix. Keep the first copy of each span in a batch. The decision links directly to the issue.',
    'documents',
    'Link a decision',
  ],
  [
    'work',
    'Work',
    'circle-dot',
    'Astra owns TEAM-1 in progress, with a link to the decision and a suggested branch name.',
    'Astra claims TEAM-1.',
    'A named agent uses MCP to pick up the issue. Lane records the assignment and suggests a branch containing the issue key.',
    'agents',
    'Connect an agent',
  ],
  [
    'git',
    'Git',
    'git-pull-request',
    'The linked Gitea branch, commit, passing replay check and open pull request on the issue.',
    'The change comes back to the issue.',
    'Lane matches TEAM-1 to a Gitea pull request. Astra records the duplicate and empty-batch test results and asks Robin for review.',
    'git',
    'Connect Git',
  ],
  [
    'approved',
    'Review',
    'badge-check',
    'Astra submitted version 3 via MCP. Robin Lee approved it. The pull request remains open.',
    'Robin approves version 3.',
    'Robin checks the evidence and signs off on the issue. Merging the pull request and moving the issue to Done remain separate actions.',
    'reviews',
    'Set an approval rule',
  ],
]

function tour() {
  return `<section id="tour" aria-label="Product tour" class="tour wrap">
    <div class="tour-bar">
      <div class="tabs" role="tablist" aria-label="Follow issue TEAM-1">${steps.map(([id, name, sym], i) => `<button id="tab-${id}" role="tab" aria-controls="step-${id}" aria-selected="${!i}" tabindex="${i ? -1 : 0}">${icon(sym)}${name}</button>`).join('')}</div>
      <div class="tour-tools"><span class="sample">Sample workspace</span>
      <button type="button" class="icon-button expand" aria-label="Expand screenshot" title="Expand screenshot">${icon('maximize-2')}</button></div>
    </div>
    ${steps
      .map(
        (
          [id, name, , alt, title, caption, path, label],
          i,
        ) => `<div class="slide" role="tabpanel" tabindex="0" id="step-${id}" aria-labelledby="tab-${id}" ${i ? 'hidden' : ''}>
      <button class="capture" aria-label="Enlarge ${name} screenshot" type="button">
        <picture><source media="(max-width: 650px)" srcset="~/assets/tour/mobile-${id}.webp">
        <img width="2880" height="1620" src="~/assets/tour/${id}.webp" alt="${alt}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'}></picture>
      </button>
      <div class="caption">
        <div><h2>${title}</h2><p>${caption} <a class="text-link" href="~/docs/${path}/">${label} ${arrow}</a></p></div>
      </div>
    </div>`,
      )
      .join('')}
    <div class="stepper"><button class="icon-button" aria-label="Previous screen" data-move="-1">${icon('arrow-left')}</button><span aria-live="polite">1 / 5</span><button class="icon-button" aria-label="Next screen" data-move="1">${arrow}</button></div>
  </section>
  <dialog class="viewer" aria-label="Expanded product screenshot">
    <div class="viewer-bar"><span class="sample">Sample workspace</span>
      <button class="icon-button" aria-label="Previous screenshot" data-move="-1">${icon('arrow-left')}</button>
      <button class="icon-button" aria-label="Next screenshot" data-move="1">${arrow}</button>
      <button class="icon-button close" aria-label="Close screenshot" autofocus>${icon('x')}</button>
    </div>
    <div class="viewer-body" tabindex="0"></div>
  </dialog>`
}
export function home() {
  return `<main id="main">
    <section class="hero">
      <div class="wrap hero-inner">
        <div class="hero-text">
          <h1>Plan the work.<br><em>Keep the data.</em></h1>
          <p>Lane puts issues, collaborative docs, and code reviews on infrastructure you control. Give people and AI agents one queue, with humans in charge of approval.</p>
          <div class="actions">
            <a class="button primary" href="~/docs/">Read the docs ${arrow}</a>
            <a class="button" href="https://lane.d0s.dev/" target="_blank" rel="noopener" title="Existing workspace · Sign-in may be required">Open Lane ${icon('arrow-up-right')}<span class="sr"> (existing workspace, sign-in may be required)</span></a>
          </div>
        </div>
        ${landscape()}
      </div>
    </section>
    ${tour()}
    <section class="ops wrap">
      <div class="kicker">For operators</div>
      <h2>What runs on your network?</h2>
      <div class="points">
        <div>${icon('server')}<h3>Go and PostgreSQL</h3><p>One Go binary serves the UI and API. PostgreSQL holds issues, pages, files, permissions, and history. Run both products together or scale Work and Docs separately.</p><a class="text-link" href="~/docs/postgresql/">Plan storage ${arrow}</a></div>
        <div>${icon('fingerprint')}<h3>Your identity provider</h3><p>Start with local accounts. Add Keycloak over OIDC or use LDAPS with your directory. Keep enrollment closed and decide which groups can see each project.</p><a class="text-link" href="~/docs/keycloak/">Set up Keycloak ${arrow}</a></div>
        <div>${icon('cable')}<h3>Optional connections</h3><p>Use issues and docs without internet access. Connect a reachable GitHub, GitLab, Gitea, or Forgejo server and grant MCP clients access when policy allows.</p><a class="text-link" href="~/docs/disconnected/">Map network traffic ${arrow}</a></div>
      </div>
    </section>
    <section class="start" id="quickstart"><div class="wrap start-inner">
      <div><div class="kicker">Quickstart</div><h2>Run Lane yourself.</h2>
      <p>From an authorized source checkout with Docker Compose and OpenSSL, start a disposable workspace.</p>
      <div class="command"><code>${snippet('tour.sh')}</code>${copyButton}</div>
      <a href="~/docs/release/" class="version">v${release.version} · Public artifacts pending ${arrow}</a></div>
      ${routeList(true)}
    </div></section>
  </main>${footer}`
}
export function pricing() {
  return `<main id="main" class="pricing">
    <div class="wrap price-grid">
      <section><div class="kicker">Pricing</div>
        <h1>You bring the infrastructure.<br><em>We’ll bring<br>the cactus.</em></h1>
        <p>Lane is self-hosted under the <a class="text-link" href="~/license.txt">Apache-2.0 license</a>. No activation key or per-seat fees. You cover hosting, backups, upgrades, and operations.</p>
      </section>
      <section class="calculator" aria-label="Self-hosted license calculator">
        <div class="price-art">${landscape()}</div>
        <div class="calc-content">
          <label for="size">Team size <output for="size" id="count">25 people</output></label>
          <input type="range" id="size" min="1" max="1000" value="25" aria-valuetext="25 people">
          <div class="ticks"><span>1</span><span>1,000</span></div>
          <div class="total">Self-hosted license fee <strong>$0</strong></div>
          <a class="button primary" href="~/docs/local/">Read the installation guide ${arrow}</a>
        </div>
      </section>
    </div>
  </main>${footer}`
}
