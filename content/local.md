# Try Lane locally

Run a sample workspace with Docker or start an empty one with Compose.

## Try Lane with Docker

```bash
{{tour.sh}}
```

Open [127.0.0.1:8090](http://127.0.0.1:8090) and sign in as `admin` with the password printed in your terminal. **Ctrl+C** deletes the demo.

## Persistent install

Compose starts a fresh workspace. Stop the demo, save [compose.yaml]({{sourceURL}}/raw/refs/tags/v{{version}}/docker/compose.yaml) in an empty directory, then run these commands there.

```bash
{{compose.sh}}
```

Read the initial password.

```bash
{{local-admin.sh}}
```

Sign in at [127.0.0.1:8090](http://127.0.0.1:8090) as `admin`. Change the password in **Settings → Account**.

## Stop and resume

Run `docker compose stop` to pause Lane. Run `docker compose up -d --wait` in the same directory to resume.

Lane stores PostgreSQL {{postgres}} and its keys in the `lane-data` volume. **Removing the volume deletes your work.** [Back up the volume](~/docs/recovery/#docker-compose) before upgrading.

## Docker without Compose

The demo includes PostgreSQL. To use your own database, follow the [server image instructions]({{sourceURL}}/blob/v{{version}}/docs/operations.md#docker-with-an-existing-database).

## Before sharing

Keep local workspaces on your computer. For a team, use [HTTPS and a separate database](~/docs/deployment/).

## Local cluster

Already have Kubernetes? [Install with Helm](~/docs/kubernetes/). To try the chart without an existing cluster, <a href="~/examples/lane-kind.sh" download>download the optional kind example</a>. It builds Lane from source and starts a disposable cluster with PostgreSQL. Use sample data only.

Review the script first. You need Bash, Docker, kind, kubectl, Helm, OpenSSL and port 18090. Run `bash /path/to/lane-kind.sh` from the checkout root. Open `http://127.0.0.1:18090/`, then sign in as `admin` with the printed password in a private window. Ctrl+C removes the cluster, its database and the temporary Lane image.
