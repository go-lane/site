# Prepare a disconnected install

Stage a matching image and chart, verify the transfer, and map the connections your network policy must allow.

## Verify the kit

Obtain the **authorized operator kit** and an independently authenticated checksum through your release process. Use a clean staging directory, GNU SHA-256 tools, tar, Helm, and Skopeo. The example uses the [recorded local kit](~/docs/release/#local-kit) only. There is no anonymous download.

```bash
(
  set -eu
  printf '%s  %s\n' '{{kitSha}}' '{{kit}}.tar.gz' | sha256sum -c -
  tar -xzf {{kit}}.tar.gz
  cd {{kit}}
  printf '%s  SHA256SUMS\n' '{{sumsSha}}' | sha256sum -c -
  sha256sum -c SHA256SUMS
  helm show chart ./lane-{{version}}.tgz
  cat lane-{{version}}.digest
)
```

Expect every checksum to pass, chart and app versions `{{version}}`, and the recorded `sha256:{{imageDigest}}` index. Stop on a mismatch. Hashes alone cannot identify a publisher. Inspect the source, image inventories, and exceptions under your approval process. With the authorized source and Node available, run the archive checker from its root.

```bash
node scripts/check-images.mjs /staging/{{kit}}/lane-{{version}}.oci.tar \
  {{version}} {{build}}
```

**First login** follows the [internal deployment](~/docs/deployment/#finish-setup) once you have supplied PostgreSQL, trusted routing and a bootstrap Secret. Use a local administrator. **Cleanup** of staging media should follow the transfer policy after repeat verification. Retain an approved rollback set. Never transfer a working checkout’s credentials or live database as part of the binary kit.

## Build from approved source

If you have source access instead of a kit, use a clean Git checkout at the [documented revision](~/docs/release/#source-evaluation) on an approved connected builder. Prepare Docker Buildx, Bash, Node {{node}} with npm, Helm, Skopeo, OpenSSL, tar and GNU `sha256sum`. The release scripts use a temporary builder and a disposable loopback registry. They need access to container images, the scanner, and build dependencies.

```bash
./scripts/export-images.sh
./scripts/dist.sh
```

In `artifacts/release-{{version}}/`, verify `SHA256SUMS`. Select the chart, OCI archive, digest, and three SPDX inventories. Include the source revision, license and dependency notices. Inspect the files before transfer. Generate and authenticate a new checksum list for this exact selection. Locally rebuilt manifests and packages can have different digests. Use your own approved checksum list and image digest for the remaining steps.

## Stage and transfer

1. Include the verified archive, the matching Helm package, digest file, check list, software inventories, and [offline docs](#offline-docs). Confirm the target CPU architectures and internal container runtime.
2. Supply PostgreSQL {{postgres}} separately. Include approved images and manifests for any database operator, DNS, ingress or Gateway controller, storage, identity, observability, and backup components you use. Include internal trust roots, image-pull configuration and the tools to verify the artifacts. Keep private keys and installation secrets inside their approved boundary.
3. Review the full media inventory. Transfer through your approved channel. Repeat checksum validation inside the boundary before import. Provision namespace Secrets through the internal credential store.
4. The evaluation kit targets Kubernetes. For a separate approved Compose bundle, import both Lane and PostgreSQL locally and check every image reference in its Compose file. A pinned external PostgreSQL reference must resolve locally or via your mirror. Avoid source builds or scripts that pull dependencies at install time.

## Mirror images and chart

On the inside, set `REGISTRY` to the approved registry host, including any port. Configure Skopeo and Helm with its trusted TLS chain and appropriate registry access. Run from the extracted kit directory. Keep all manifest platforms and compare the raw index after transfer.

```bash
(
  set -eu
  : "${REGISTRY:?Set REGISTRY to your internal registry host}"
  dest="$REGISTRY/platform/lane:{{version}}"
  skopeo copy --all --preserve-digests \
    oci-archive:lane-{{version}}.oci.tar "docker://$dest"
  skopeo inspect --raw "docker://$dest" > mirrored-index.json
  expected=$(cat lane-{{version}}.digest)
  test "sha256:$(sha256sum mirrored-index.json | cut -d ' ' -f1)" = "$expected"
  printf 'Verified %s\n' "$expected"
)
```

Install the local chart file directly, or mirror it to an internal OCI repository with an approved write grant. Verify the retrieved package before using it.

```bash
(
  set -eu
  : "${REGISTRY:?Set REGISTRY to your internal registry host}"
  target=$(mktemp -d)
  helm push lane-{{version}}.tgz "oci://$REGISTRY/platform/charts"
  helm pull "oci://$REGISTRY/platform/charts/lane" --version {{version}} -d "$target"
  cmp lane-{{version}}.tgz "$target/lane-{{version}}.tgz"
)
```

Set `image.repository` to the destination without the tag and `image.digest` to the verified index including `sha256:`. Check image-pull Secrets and **node** trust for the registry. The app’s `caConfigMap` only affects Lane workloads. Use the [production values](~/docs/deployment/) with your actual host. For client-side rendering provide a stable integration key explicitly. Secure rendered manifests and Helm history.

A local kind cluster loaded the matching archive and ran the packaged chart with preloaded images. A loopback registry test preserved the image digest and reproduced the chart bytes. It used local HTTP on an isolated machine. Verify TLS and authentication separately on your registry. An end-to-end air-gapped installation remains unverified.

## Runtime connections

The core UI, issues, collaborative documents, plans, and local sign-in can operate without public internet egress while Lane, PostgreSQL, and internal infrastructure remain reachable. Cutting **all** Pod egress also cuts database access. Browser draft recovery is not a replacement for the service.

| From | Destination | When needed |
| --- | --- | --- |
| Browser | Internal Lane HTTPS origin, typically TCP 443 | UI, API, editing, files, and authentication. Assets are served locally. |
| Gateway | Lane Service 80 to Pod 8080 | Preserve paths and Host. No sticky sessions required. |
| Lane | PostgreSQL writer, usually TCP 5432 | Required for data, sessions, and readiness. |
| Cluster and nodes | Internal DNS, time sync, image registry | Resolve names, validate time-sensitive credentials, pull on startup or reschedule. DNS often needs UDP and TCP 53. |
| Browser and Lane | OIDC issuer over HTTPS | Browser authorization plus server discovery, token exchange, and signing keys. Use internal Keycloak or local login. |
| Lane | Directory via LDAPS, usually 636 | Optional directory login. |
| Work | Approved Git provider HTTPS endpoints | Optional outbound sync. Inbound hooks need a separate provider-to-Lane route. |
| MCP client | Lane HTTPS origin, including `/mcp` and OAuth routes | Optional. Verify client and model traffic separately. An external agent can carry data outside the network. |
| Monitoring and backup tools | Private metrics listener 9090, database, and backup storage | Only when configured. Restrict each path independently. |

## Test the boundary

Start with local accounts and no extra integrations. Set `networkPolicy.enabled` with an enforcing CNI, explicit `httpFrom` and `metricsFrom` peers, then `networkPolicy.restrictEgress` with allow rules for DNS, PostgreSQL, and approved services. Empty ingress lists block their ports. Allow the Helm test Pod if needed. The chart policy covers app Pods only. Review migration Jobs, controllers, nodes, clients, and registry pulls separately.

Block public egress and check sign-in, two concurrent editors, a linked issue, attachment retrieval, and human approval. Test that disabled Git and MCP paths remain unavailable. Review denied DNS and connection logs. Reschedule onto a clean node and [rehearse a restore and rollback](~/docs/recovery/) before admitting restricted work.

## Offline docs

<a class="download-link" href="~/lane-docs.zip" download>Download Lane docs and static site (ZIP)</a>

Unzip into an empty folder and serve that folder from your internal static web server. Keep the directory structure and enable directory indexes. For a workstation with Node 20 or later, run the included loopback server from the extracted root.

```bash
node serve.mjs .
```

Open `http://127.0.0.1:4173/docs/`. Search, typography, and screenshots use local files. External reference links and **Open Lane** still point outside the bundle. Stop the workstation server with Ctrl+C. The archive contains documentation and the product tour. Obtain the Lane installer separately.
