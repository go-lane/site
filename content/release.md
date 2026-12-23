# Release status

Lane {{version}} is the first preview. The server and Helm chart share one version. Try it with sample data before planning a rollout.

## Availability

While a preview is private, GitHub returns 404 without access. Sign in to GitHub and [authenticate to GHCR](https://docs.github.com/en/packages/working-with-a-github-packages-registry/working-with-the-container-registry#authenticating-to-the-container-registry) for private pulls.

Browse the [source on GitHub]({{sourceURL}}) or open the [v{{version}} release]({{releaseURL}}). Try [Docker](~/docs/local/) or save [compose.yaml]({{sourceURL}}/raw/refs/tags/v{{version}}/docker/compose.yaml) for a [persistent workspace](~/docs/local/#persistent-install).

| Release file | Intended use |
| --- | --- |
| [Helm chart]({{downloadURL}}/lane-{{version}}.tgz) | [Install with Helm](~/docs/kubernetes/) from this file or `{{chartRef}}`. |
| [Container image archive]({{downloadURL}}/lane-{{version}}.oci.tar) | Mirror Linux amd64 and arm64 images. Pull `{{imageRepo}}:{{version}}` for [an existing database](~/docs/local/#docker-without-compose). |
| [Offline Compose bundle]({{downloadURL}}/lane-compose-{{version}}.tar.gz) | [Mirror the server and PostgreSQL images](~/docs/disconnected/#stage-and-transfer) for a private network. |
| [Checksums]({{downloadURL}}/SHA256SUMS) and [image digest]({{downloadURL}}/lane-{{version}}.digest) | [Verify files](~/docs/disconnected/#verify-the-kit) before importing them. |
| SPDX inventories for [amd64]({{downloadURL}}/lane-linux-amd64-{{version}}.spdx.json), [arm64]({{downloadURL}}/lane-linux-arm64-{{version}}.spdx.json) and the [web client]({{downloadURL}}/lane-web-{{version}}.spdx.json) | Review packaged dependencies with your software inventory tools. |

The [Apache-2.0 license](~/license.txt) permits self-hosting. There’s no activation key or self-hosted license fee. You supply hosting and operations.

## Verify the download

Lane {{version}} was built while the repository was private. This release includes BuildKit provenance and SPDX inventories. It has no GitHub artifact attestation.

Download [SHA256SUMS]({{downloadURL}}/SHA256SUMS) with your files. In the download directory, run the following command and compare the result with the digest below.

```bash
shasum -a 256 SHA256SUMS
```

```text
{{sumsSha}}
```

Stop if it differs. Then [check the complete kit](~/docs/disconnected/#verify-the-kit). For registry pulls, the multi-platform server image digest is `sha256:{{imageDigest}}`.

## Source evaluation

Use the [tagged checkout]({{sourceURL}}/tree/v{{version}}) for a source build. From its root, build [the server]({{sourceURL}}/blob/v{{version}}/docs/verification.md#reproduce-the-build) or start a [disposable Kubernetes cluster](~/docs/local/#local-cluster). Source builds need access to base images and dependency feeds.

## Local kit

For a transfer, keep the chart, image archive, Compose bundle, digest, checksums and inventories from one release together. The chart and Compose bundle pin the multi-platform image index. The registry chart manifest, chart archive and image index have different digests. Follow the [transfer guide](~/docs/disconnected/) to mirror them. Supply PostgreSQL {{postgres}} separately.

## Before a rollout

Use a fresh database for evaluation. Rehearse backups, a full upgrade and a rollback with representative data. Verify actual routing, CA rotation, registry access, identity policies and failure recovery. A local test does not establish suitability for sensitive data.
