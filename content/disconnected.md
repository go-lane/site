# Prepare a disconnected install

Verify the release files on a connected machine, transfer them to your network and mirror the image in your registry.

## Verify the kit

From [v{{version}}]({{releaseURL}}), download the [Helm chart]({{downloadURL}}/lane-{{version}}.tgz), [OCI image archive]({{downloadURL}}/lane-{{version}}.oci.tar), [image digest]({{downloadURL}}/lane-{{version}}.digest) and [SHA256SUMS]({{downloadURL}}/SHA256SUMS) into an empty directory.

Compare the checksum file with the [release guide](~/docs/release/#verify-the-download) using a trusted connection. For a partial download, confirm that every file you chose has a matching entry. From the directory containing the files, use GNU SHA-256 tools.

```bash
sha256sum --check --ignore-missing SHA256SUMS
```

Look for **OK** beside the chart, image archive and digest file. Stop if any required file is missing or differs. Check `helm show chart ./lane-{{version}}.tgz` for matching chart and app versions. Keep the software inventories and publisher verification with your release records.

## Stage and transfer

1. Include the verified files, [offline docs](#offline-docs) and the tools you’ll need inside the network. Check CPU architectures and runtime compatibility.
2. Supply PostgreSQL {{postgres}} separately. Include the images and configuration for DNS, routing, storage, identity, monitoring and backups as needed. Bring trusted CA certificates. Keep private keys and credentials inside their security boundary.
3. Transfer the files through your approved channel. Repeat verification inside the network before importing anything. Keep the previous release for rollback. Dispose of temporary copies under your transfer policy.

For Docker Compose, stage [the Compose bundle]({{downloadURL}}/lane-compose-{{version}}.tar.gz) and both Lane and PostgreSQL images. In the extracted directory, set `LANE_IMAGE` in `.env` to your mirror repository followed by `@` and the verified index digest. Mirror or preload the exact PostgreSQL image pinned in `compose.yaml` as well.

To use a PostgreSQL mirror, save the following as `compose.override.yaml` beside `compose.yaml`. Change the registry path and preserve the digest. Both images must be reachable from Docker before starting the persistent installation.

```yaml
services:
  db:
    image: registry.example.org/platform/postgres@sha256:69bacad2d537e24ac7f3e54cf875c3f0c2e8a985a40db3f63d27ab777748cd67
```

Run `./scripts/start.sh` in the extracted directory. Follow the [offline bundle instructions]({{sourceURL}}/blob/v{{version}}/docs/operations.md#build-from-source-or-use-the-offline-bundle) to finish setup and protect your credentials.

## Mirror images and chart

Replace `registry.example.org` with your internal registry. Configure Skopeo and Helm to trust its TLS chain and authenticate. Run from the directory containing the verified files.

### Copy the image

```bash
skopeo copy --all --preserve-digests oci-archive:lane-{{version}}.oci.tar \
  docker://registry.example.org/platform/lane:{{version}}
```

Compare the following hash with the value after `sha256:` in `lane-{{version}}.digest`. Stop if the index changed.

```bash
skopeo inspect --raw docker://registry.example.org/platform/lane:{{version}} | sha256sum
```

Set `image.repository` to `registry.example.org/platform/lane` and preserve the verified `image.digest`. Each node must trust the registry. Configure image pull Secrets if needed. Lane’s `caConfigMap` only affects its workloads.

### Choose a chart location

The simplest option is to [install the local chart](~/docs/deployment/#install-a-local-chart). If you use an internal Helm registry, push the same package there.

```bash
helm push lane-{{version}}.tgz oci://registry.example.org/platform/charts
```

Pull the chart into an empty directory and compare its SHA-256 against the verified package.

```bash
helm pull oci://registry.example.org/platform/charts/lane --version {{version}}
```

Use the internal OCI address in the [Helm install command](~/docs/kubernetes/) with `-f lane-values.yaml` for the mirror settings. [Sign in as the first administrator](~/docs/deployment/#finish-setup) over your internal HTTPS route.

A local registry test preserved the image index and chart bytes. A fully disconnected deployment remains unverified.

## Build from approved source

Skip this step when you have release files. To build your own, start from a clean [source checkout](~/docs/release/#source-evaluation) on a connected machine. Use Docker Buildx, Bash, Node {{node}} with npm, Helm, Skopeo, OpenSSL, tar and GNU SHA-256 tools. The build needs the base images, scanner and dependencies.

```bash
./scripts/export-images.sh && ./scripts/dist.sh
```

In `artifacts/release-{{version}}/`, verify `SHA256SUMS`. Select the chart, OCI archive, digest and three SPDX inventories. Include the revision, license and dependency notices. Authenticate a new checksum list for this exact selection. Rebuilt packages may have different digests.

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

Open `http://127.0.0.1:4173/docs/`. Search, typography, and screenshots use local files. External links, including **Team sign-in** for the maintainers’ workspace, still point outside the bundle. Stop the workstation server with Ctrl+C. The archive contains documentation and the product tour. Obtain the Lane installer separately.
