# Verification record

See [content sources](content-sources.md) for the fixture and [release status](../content/release.md) for the current download links.

## Lane 0.1.0, December 23, 2026

All eight files from [the Lane build](https://github.com/go-lane/lane/commit/25c4a102355effeea07e78f991c1bd707a22a864) matched the GitHub asset digests. The release guide records the SHA-256 of the checksum file and the Linux amd64 and arm64 image index pinned by both the Compose bundle and chart.

The README, home page and local guide use the same `docker run` command. On arm64, the local image built from the release binary started a seeded demo, accepted the generated password for `admin` and stopped on Ctrl+C. The standalone Compose file created a fresh workspace with one volume. Login, a changed password, an issue and a linked decision survived container replacement. A separate project restored from the stopped volume retained both records and their link.

The downloaded arm64 server image passed a Docker install with PostgreSQL 17, first setup, token removal and sign-in. The Compose bundle passed its readiness check. The site’s disposable kind example started a working Carbon Dark workspace.

A disposable cluster pulled the downloaded chart through a loopback OCI registry and used the packaged image by digest. Both default Services passed `helm test`. Chrome signed in as `admin`, changed the generated password and confirmed the old password failed. The original Secret survived a scale-up and Helm removed it when initial setup was disabled. The changed password still worked. A separate combined installation used a custom password key in an existing Secret. Uninstall preserved that Secret.

Desktop, mobile and offline site tests passed. The browser copied the Docker, Compose, password and Helm commands on desktop and phone. Anonymous download and OCI checks used local fixtures. Run `npm run check:release` against GitHub and GHCR after enabling public access.

## Installation guides, December 15, 2026

- Checked the application release workflow and package scripts for the GitHub asset names and registry paths. GitHub returned 404 for anonymous access to the repository, release and linked assets. GHCR denied anonymous pulls of both repositories.
- Tested the single Helm command with a loopback OCI host and `--plain-http` on a disposable kind cluster. The test used the matching local kit, a preloaded image and a PostgreSQL 17 fixture. Work and Docs both passed `helm test`. The combined Ingress install from the local chart also passed. The Gateway example rendered. Uninstall retained the two Secrets and database.
- The manual OIDC merge preserved database and integration keys and added four OIDC fields. Both deployments restarted by label. An immediate post-restart Helm test failed once, then passed on retry. Wait for replacement Pods and service readiness before testing.
- Verified checksum validation, image index preservation and a byte-identical chart pull with a loopback registry. Tested the libpq service examples for connection details, backup and restore to a new database using a local PostgreSQL socket. The public registry and a fully disconnected cluster were outside these tests.
- Ran site checks at both base paths and in the offline archive. Chrome verified the exact Helm clipboard text at desktop and phone widths.

## Original site checks, December 14, 2026

### Website

- A clean install with Node 24.19.0, `npm ci --ignore-scripts --no-audit --no-fund`, `npm run check` and a separate Pages production build passed. The local branch also passed `git diff --check`. These local checks preceded the GitHub Pages deployment.
- The static checker builds at a domain root and at `/site/`. It verifies all 16 routes, duplicate IDs, navigation, fragment targets, local assets, search results, metadata, sitemap, robots and unpacked ZIP destinations.
- `BROWSER_CHANNEL=chrome npm test` exercised keyboard tab movement, the skip link, tour selection, zoom and Escape, local search, heading reload, clipboard contents, pricing range endpoints, ZIP download, and mobile navigation at the root, under `/site/`, and from an unpacked archive. The harness blocked nonlocal browser requests and recorded no attempted third-party asset requests.
- All 16 pages passed viewport width checks and axe-core’s selected WCAG A and AA rules at 1440 and 390 pixels. The browser test also checks representative routes at 320, 375, 650, 700, 760, 768, 900, 1024, 1280, and 1920 pixels. This is an automated check, not accessibility certification.
- A separate local WebKit run with iPhone 13 emulation checked six routes, touch interaction with the tour, search, and the mobile guide menu. A physical phone was not tested.
- Reviewed rendered desktop and mobile layouts, all ten source captures and the generated social card. The browser test refreshes the ignored full-page screenshots in `.local/qa/`.

### Product trials

All records were synthetic. Test environments used committed application exports, disposable databases and loopback services.

| Area | Result |
| --- | --- |
| Compose and local Kubernetes | The source revision in `content/release.json` passed the seeded tour login and plan read, sample teardown, persistent administrator creation and login after bootstrap removal and restart. The optional kind example ran with Helm 4, passed Helm’s test, forwarded the service, created and authenticated the administrator through the API, and cleaned up. |
| Keycloak | A fresh realm imported into real Keycloak issued signed ID tokens. Chrome followed the HTTPS callback using a pinned test certificate. Group mapping, a second administrator and S256 were verified. Unverified email, missing group, closed enrollment and suspension were denied. A user admitted through review signed in as viewer. The sample Secret patch preserved unrelated data in a separate kind test with a zero-replica target. |
| PostgreSQL | An internal Docker network supplied a test DNS alias, private root and PostgreSQL 17. Owner migration and runtime schema verification succeeded with `verify-full`. A different hostname failed verification. Amazon RDS and external endpoints were not contacted. |
| Git and MCP | The captured Astra revision ran against two disposable Gitea repositories. The test checked the named claim, linked decision, provider branch, commit, pull request and check record, evidence, browser approval, separate provider merge and separate completion. |
| Distribution | Anonymous source, release and registry probes did not yield an installable distribution. The previous transfer kit passed checksums but failed the current generated-key assertion. A fresh two-platform build from the captured Astra revision passed the archive checker, SPDX and provenance checks, and a loopback OCI registry round trip. The documented evaluation archive, checksum file, nine members and chart values were verified. |
| Packaged deployment | Both production examples rendered. The application’s `scripts/smoke-kind.sh` passed on the new local package with TLS ingress, migration and runtime roles, MCP continuity, scaling, a failed restricted migration, suspension, restore and credential revocation, reauthentication, and standalone and combined modes. It used a disposable single-node cluster. |

## Limits

No public release, publisher identity verification, production Gateway, enterprise identity policy, live RDS, multi-node failure, full network-isolated installation or production rollback was tested. No custom domain, DNS or hosting configuration was changed. The offline documentation test applies to the static website. It does not establish disconnected operation of a customer deployment.
