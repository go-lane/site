# Lane website

Static product pages, an interactive screenshot tour, and the public operator manual. The production output is ordinary HTML, CSS, JavaScript, and local assets. Search uses a locally generated index. There are no runtime packages, analytics, or external asset requests.

## Run locally

Use Node 20.12+ and npm. The lockfile pins build and verification tools. The preview server binds only to loopback.

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm run dev
```

Open [the home page](http://127.0.0.1:4173/), [the docs](http://127.0.0.1:4173/docs/) or [pricing](http://127.0.0.1:4173/pricing/). Rerun `npm run build` after edits and refresh. Use `npm run preview` to serve an existing `dist/`. Set `PORT` to change the port.

## Author a guide

1. Add a row to `content/navigation.json` in the intended reading order. Use a simple lowercase slug, a menu label and an icon name from `lucide-static/icons/`. An optional fourth string supplies search keywords. The empty slug is reserved for `content/overview.md`.
2. Create `content/<slug>.md` with a single H1, a blank line and a one-line plain-text description. Use H2 for sections and H3 for subsections. Keep headings unique. The renderer makes lowercase, hyphenated IDs, an on-page menu, copyable fenced code blocks, adjacent-page links and a search entry per section.
3. Use `[Database guide](~/docs/postgresql/)` for site paths, `[section](#my-section)` for local sections and absolute HTTPS links for external references. The `~/` prefix is replaced at build time. Use trusted Markdown only. Keep internal deliberations, customer data, private project links and credentials out of this repository.
4. Use one action per code block. A single `bash` command renders with a prompt and a copy button. Use `yaml`, `sql` or `text` for other examples. Put reusable commands in `content/snippets/` and include them with a token like `{{helm.sh}}`. Keep optional automation out of the install steps. The build offers `kind.sh` as a separate download in Local evaluation.
5. Run `npm run check` and browser verification. Inspect the new page, including its headings, clipboard content, long lines, links and narrow layout. The build regenerates HTML, search, sitemap, and the offline ZIP together.

## Update a release

- Work from an approved, clean, committed application revision. Keep the version and repository in `content/release.json` aligned with the tagged build. Verify the app and chart versions, image index, archive bytes, SHA-256 lists and source labels independently. Matching version strings alone do not establish compatibility.
- Set `repository` and `version` in `content/release.json`. Record the verified SHA-256 of `SHA256SUMS` as `sumsSha` and the multi-platform image digest as `imageDigest`, both as lowercase hex without a prefix. The renderer derives `{{sourceURL}}`, `{{releaseURL}}`, `{{downloadURL}}`, `{{imageRepo}}` and `{{chartRef}}` from those fields. Check these against the application release workflow, including the asset names.
- Run `npm run check:release -- /path/to/release-directory` with Helm, Skopeo and tar to check the local kit. Pass the matching Lane checkout as a second argument to compare the README and standalone Compose file. After publication, run `npm run check:release` with no argument to check source, release, chart and image **anonymously**. This compares hashes and image references, checks the README and Compose file, pulls the server and local images for both platforms by digest and compares the downloaded chart. Verify publisher identity separately. Keep planned destinations labeled as pending until anonymous retrieval and a clean install succeed. Update the home page, overview, local, Kubernetes, disconnected and release guides together.
- Check the chart's values, templates, configuration and identity behavior against the exact build. Update operator examples and the scope of verification. Exercise local, cluster and identity guides on disposable fixtures. Keep real Secrets and application bundles outside the website output.
- For UI changes, capture a synthetic Carbon workspace on desktop and phone. See [content sources](docs/content-sources.md). Keep screenshot text, captions and alternative text synchronized. Run `npm run social` to regenerate the 1200 × 630 social preview from the homepage using the browser configured below.

## Verify

```sh
npm run check
BROWSER_CHANNEL=chrome npm test
git diff --check
```

Alternatively install the matching Playwright Chromium with `npx playwright install chromium` and omit `BROWSER_CHANNEL`. Tests launch temporary loopback servers. They cover home, pricing, guides, two deployment paths and an unpacked ZIP, including local-only requests, screenshots, keyboard interaction, clipboard contents and axe checks. Screenshots are written to ignored `.local/qa/`. See [verification](docs/verification.md).

## Deployment paths

`npm run build` regenerates `dist/`. Serve its contents from any HTTP server supporting directory indexes. The Pages workflow reads the configured Pages base URL, checks the build, then supplies `SITE_URL` to set canonical, Open Graph, robots and sitemap URLs. Pages publication is still tied to pushes to main or authorized manual runs on main. The production domain is golane.sh, configured in Pages.

```sh
SITE_URL=https://go-lane.github.io/site/ npm run build
BASE_PATH=/site/ npm run preview
```

Open [the mounted site](http://127.0.0.1:4173/site/). The default metadata base is the project's Pages address. For origin-root hosting supply the assigned origin as `SITE_URL` and omit `BASE_PATH`. Navigation and assets are relative.

## Internal distribution

`dist/lane-docs.zip` includes the built guides, tour, navigation, search index, local fonts, licenses, and a loopback server. Extract into an empty directory and run `node serve.mjs .` there, or serve the folder from an internal static web server. Visit `/docs/` under that base path. The ZIP excludes production metadata, recursive ZIP links, credentials, application binaries, and tracker data. Public reference links require outbound access.
