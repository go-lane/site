# Content sources

The public site follows the Lane application. The release manifest selects the version and source repository for the download links. The screenshots use a separate synthetic fixture. Verify again after any application change.

## Artwork and typography

- The mark in `public/assets/lane-mark.svg` and the favicon use the paths and dot from `web/src/appearance.tsx`. Colors come from `web/themes/palettes.json` and the Carbon calculation in `web/src/theme.ts`.
- `templates/landscape.mjs` reuses the three saguaro contours in `web/src/landscape.tsx`. It widens the foreground and ridge paths and draws the banded sun and stars for this site. Color and proportions are adapted for a larger canvas.
- The local Inter variable font follows the product. IBM Plex Mono is used for commands. Both are distributed under the SIL Open Font License. Lucide SVGs are inlined during the build. Font and icon licenses ship under `assets/`.
- `public/license.txt` is Lane’s Apache-2.0 license. The application’s dependency notices remain with the application.

## Screenshot fixture

Use a disposable source export, never a signed-in deployment or a contributor profile. Build the web client before compiling Go. The tour used the application’s `scripts/git-browser.mjs` flow with a temporary local fixture for the decision and extra board cards. Use a fresh PostgreSQL database and Gitea instance, independent users and randomly generated credentials. Clean up all test containers, volumes, credentials, and binaries afterwards.

1. Set the Northstar workspace to Carbon dark with the palette accent. Create the decision “Keep one copy of each span” in Engineering and link “Deduplicate spans on reconnect” as TEAM-1. Add sample issues in all five board stages. Use the human review policy that permits sponsor decisions.
2. Authorize the synthetic Astra identity, connect the two local repositories, and claim the issue over MCP. Capture the decision with Delivery open and the issue in progress. Use separate provider access for the fixture commit, branch, pull request, and recorded test status.
3. Record the tests through MCP. Request review from Robin Lee. Capture development evidence and the decision after Robin approves version 3. Capture the board while the issue is still in review. Verify the provider merge and issue completion separately.
4. Use 1440 × 810 and 414 × 750 CSS pixels at double density with reduced motion. Encode full screenshots losslessly as WebP in `public/assets/tour/`. The files are `board`, `docs`, `work`, `git`, `approved` and their `mobile-` counterparts. Inspect each screenshot for credentials and unintended data before inclusion. No screenshot is a public account or a customer endorsement.

## Technical material

The application sources include the README, chart and templates, Compose configuration, launch and backup scripts, authentication code, and the operations, identity, Work, Docs, repository, agent, and review guides. External references are linked at the steps they inform, particularly the Keycloak administration manual, PostgreSQL documentation, and AWS RDS guides.

The site quotes no adoption figures, infrastructure costs, certification status or hosted service terms. Test scope and distribution limitations belong on the [release page](../content/release.md).
