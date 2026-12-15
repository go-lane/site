# Install with Helm

Build the image from source, load it into a new kind cluster, and start Lane with disposable PostgreSQL. Your existing cluster and kubeconfig stay separate.

## Local cluster

Use **Bash**, Docker with a running daemon, kind, kubectl, Helm 3 or 4, OpenSSL, and a free loopback port 18090. Run from an [authorized source checkout](~/docs/release/). Allow Docker pulls and the Node and Go build downloads. The chart requires Kubernetes {{minKubernetes}} or newer.

**First login** — Keep the terminal private. After the Helm test succeeds, open `http://127.0.0.1:18090/` and enter the printed setup token. Create the first administrator. You should land on Home.

**Cleanup** — Press Ctrl+C in this terminal to stop forwarding and delete this cluster, its database, and the temporary Lane image. The lab uses the default namespace, HTTP on loopback, and an ephemeral database with a single privileged role. Keep real data out of it.

```bash
{{kind.sh}}
```

The lab sends generated credentials to Kubernetes from private files. Helm receives no passwords. The setup token remains in the lab Secret until teardown. For a lasting installation, [remove the bootstrap key](~/docs/deployment/#finish-setup) immediately after creating the administrator.

## What passed

The block ran on a clean single-node [kind](https://kind.sigs.k8s.io/docs/user/quick-start/) cluster with Kubernetes {{kubernetes}}, kind {{kind}}, Helm {{helm}}, and PostgreSQL {{postgres}}. The chart deployed in combined mode. Helm’s test Pod passed, the forwarded setup API created the administrator, a subsequent login returned the same account, and teardown removed the cluster. This exercise used a locally built image. See the [release record](~/docs/release/#verification-record) for separate tests of the packaged chart and image.

## If setup stalls

- **Image pull** — Check Docker access to the pinned build images and the selected node image. The Lane container uses `Never` because kind loads it directly. Confirm the Docker daemon can run Linux containers for your CPU.
- **Database startup** — Check Docker memory and disk, then PostgreSQL startup and Service DNS. The local PostgreSQL container has no persistent volume. Replacing its Pod loses the data.
- **Interrupted cleanup** — Identify the exact generated name in the kind output and `kind get clusters`. Delete only that disposable cluster and its matching local image. Preserve unrelated contexts.

## Existing clusters

The chart includes no PostgreSQL server, TLS issuer, or public load balancer. For a team installation, provision an [existing database](~/docs/postgresql/), choose a verified image digest, and follow [production deployment](~/docs/deployment/) for Secrets, routing, and scaling. For an isolated cluster, [stage artifacts](~/docs/disconnected/) first.
