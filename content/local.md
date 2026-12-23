# Try Lane locally

Use a disposable workspace to explore Lane, or keep your own projects in a named Docker volume.

## Get the Compose bundle

Use Docker Compose v2, OpenSSL, `shasum`, `tar` and a POSIX shell. Download the [Compose bundle]({{downloadURL}}/lane-compose-{{version}}.tar.gz) and [SHA256SUMS]({{downloadURL}}/SHA256SUMS) to an empty directory. Compare the checksum file with the [release guide](~/docs/release/#verify-the-download). Check the Compose bundle before extracting it. It pulls prebuilt Linux images for amd64 or arm64.

```bash
grep -F '  lane-compose-{{version}}.tar.gz' SHA256SUMS | shasum -a 256 -c - &&
  tar -xzf lane-compose-{{version}}.tar.gz && cd lane
```

You can also run either script below from a [source checkout]({{sourceURL}}/tree/v{{version}}). This builds the image locally.

## Disposable tour

Run the tour in a private terminal. It prints a temporary password.

```bash
{{tour.sh}}
```

1. Wait for the local address ending in `/plans/3`. The port is random. Open that exact link in a private browser window.
2. Sign in as `maya@northstar.test` or `theo@northstar.test` with the displayed password. You should see **Zero-downtime migrations**. Compare an earlier update with today and open a linked issue under **Handoffs**.
3. Close the private window and press **Enter** in the original terminal. The script removes its Compose project and sample database. The prebuilt image stays cached. It ignores the checkout’s `.env` and uses a separate project name.

The tour uses built-in sample records. The [website tour](~/#tour) shows a separate synthetic Git exercise. If your terminal was forcibly closed, use `docker compose ls -a` to identify the exact `lane-tour-…` project before removing anything. Never run an untargeted volume deletion in a persistent installation.

## Persistent install

Run this from a fresh checkout or the extracted `lane/` directory of the [Compose bundle]({{downloadURL}}/lane-compose-{{version}}.tar.gz). Keep port 8090 free. The launcher creates private credentials in `.env`. Use a private terminal.

```bash
{{start.sh}}
```

Wait for both containers to be healthy. Open `http://127.0.0.1:8090/` and use the printed setup token to create your organization and its first local administrator. Verify that Home loads. If interrupted, recover the token privately from `.env`.

Remove just the `LANE_BOOTSTRAP_TOKEN` line after setup. Run the launcher again, then confirm a new sign-in. Keep `LANE_DB_PASSWORD` and `LANE_INTEGRATION_KEY`. Store protected copies separately from your [database backups](~/docs/recovery/). Never share resolved Compose configuration.

## Stop and resume

Use `docker compose stop` to pause Lane. Run `{{start.sh}}` in the same directory to resume. Keep the same Compose project name.

PostgreSQL {{postgres}} retains your data in the project's `postgres` volume. A normal `docker compose down` removes containers and the network while keeping the volume. **Adding `--volumes` deletes the database.** Back up before intentionally removing a persistent installation.

Set `LANE_PORT` to change the host port. Set `LANE_MODE=work` or `LANE_MODE=docs` to serve one product. The default is `all`. Rerun the launcher after editing `.env`.

## Docker without Compose

If you already have a PostgreSQL {{postgres}} database reachable from the container, create an owner-only `lane.env` file. Set `DATABASE_URL` to its connection URI. Set `LANE_BOOTSTRAP_TOKEN` and `LANE_INTEGRATION_KEY` to separate random values generated with `openssl rand -hex 32`. Use one KEY=value per line. Keep this file outside source control.

```bash
docker run -d --name lane --restart unless-stopped --read-only --cap-drop ALL \
  --security-opt no-new-privileges --env-file lane.env \
  -p 127.0.0.1:8090:8080 {{imageRepo}}:{{version}}
```

Wait for `http://127.0.0.1:8090/readyz` to return HTTP 200. Create the first administrator in the browser, remove the setup token from the file, and recreate the Lane container with the same database and key. See the [Docker instructions]({{sourceURL}}/blob/v{{version}}/docs/operations.md#docker-with-an-existing-database).

## Before sharing

The local stack uses loopback HTTP and an unencrypted database connection on its Docker network. Keep it private. For team access use an HTTPS origin, secure cookies, and a database with verified TLS. See [deployment settings](~/docs/deployment/) and [first project](~/docs/project/).

## Local cluster

Already have Kubernetes? [Install with Helm](~/docs/kubernetes/). To try the chart without an existing cluster, <a href="~/examples/lane-kind.sh" download>download the optional kind example</a>. It builds Lane from source and starts a disposable cluster with PostgreSQL. Use sample data only.

Review the script first. You need Bash, Docker, kind, kubectl, Helm, OpenSSL and port 18090. Run `bash /path/to/lane-kind.sh` from the checkout root. Open `http://127.0.0.1:18090/`, then sign in as `admin` with the printed password in a private window. Ctrl+C removes the cluster, its database and the temporary Lane image.
