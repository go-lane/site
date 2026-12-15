# Try Lane locally

Use a disposable workspace to explore Lane, or keep your own projects in a named Docker volume.

## Disposable tour

Start in the root of an [authorized source checkout](~/docs/release/) on a machine with a POSIX shell, Docker Engine with Compose v2, OpenSSL, and access to the build dependencies. Use a private terminal. The script prints a temporary password.

```bash
{{tour.sh}}
```

1. Wait for the local address ending in `/plans/3`. The port is random. Open that exact link in a private browser window.
2. Sign in as `maya@northstar.test` or `theo@northstar.test` with the displayed password. You should see **Zero-downtime migrations**. Compare an earlier update with today and open a linked issue under **Handoffs**.
3. Close the private window and press **Enter** in the original terminal. The script removes its Compose project, database volume, and temporary image. It ignores the checkout’s `.env` and uses a separate project name.

The tour uses built-in sample records. The [website tour](~/#tour) shows a separate synthetic Git exercise. If your terminal was forcibly closed, use `docker compose ls -a` to identify the exact `lane-tour-…` project before removing anything. Never run an untargeted volume deletion in a persistent installation.

## Persistent install

In a fresh, dedicated checkout, keep port 8090 free. Avoid sharing a Compose project name or image tag with another checkout. The launcher creates private credentials in `.env`. Run this outside recorded terminals and CI logs.

```bash
{{start.sh}}
```

Wait for both containers to be healthy. Open `http://127.0.0.1:8090/` and use the printed setup token to create your organization and its first local administrator. Verify that Home loads. If interrupted, recover the token privately from `.env`.

Remove just the `LANE_BOOTSTRAP_TOKEN` line after setup. Run the launcher again, then confirm a new sign-in. Keep `LANE_DB_PASSWORD` and `LANE_INTEGRATION_KEY`. Store protected copies separately from your [database backups](~/docs/recovery/). Never share resolved Compose configuration.

## Stop and resume

```bash
docker compose stop
{{start.sh}}
```

PostgreSQL {{postgres}} retains the database, pages, file bytes, and history in the project's `postgres` volume. A normal `docker compose down` removes containers and the network while keeping the volume. **Adding `--volumes` deletes the database.** Back up before intentionally removing a persistent installation.

Set `LANE_PORT` to change the host port. Set `LANE_MODE=work` or `LANE_MODE=docs` to serve one product. The default is `all`. Rerun the launcher after editing `.env`.

## Before sharing

The local stack uses loopback HTTP and an unencrypted database connection on its Docker network. Keep it private. For team access use an HTTPS origin, secure cookies, and a database with verified TLS. See [deployment settings](~/docs/deployment/) and [first project](~/docs/project/).
