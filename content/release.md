# Release status

Lane {{version}} is available for evaluation from an authorized checkout or an approved local kit. Anonymous installation is not yet available.

## Availability

Last checked **{{checked}}**. The application and chart declare version `{{version}}`. The code is licensed under [Apache-2.0](~/license.txt). No activation key or self-hosted license fee is required. You supply hosting and operations.

| Distribution check | Result without credentials |
| --- | --- |
| Source repository and raw `astra` README | HTTP 404 |
| Release tag `v{{version}}` on GitHub | HTTP 404 |
| Image manifest at `ghcr.io/go-lane/lane:{{version}}` | Pull authorization denied |
| Chart manifest at `ghcr.io/go-lane/lane/charts/lane:{{version}}` | Pull authorization denied |

Those registry coordinates come from the release workflow. They are **not install instructions**. The responses do not establish whether private artifacts exist. **Open Lane** leads to an existing workspace that may require sign-in.

## Source evaluation

Use the authorized `astra` source at `{{build}}` for the current product tour. The Compose, Keycloak, and kind quickstarts were exercised at `{{source}}`. The changes between these revisions affect the UI, tests, and documentation. Verify the revision against your approved source. Run from the root containing `compose.yaml`, `Dockerfile`, `scripts/`, and `charts/lane/`. A source build needs access to its base images and dependency feeds.

Use the [Compose tour](~/docs/local/) or [single-cluster quickstart](~/docs/kubernetes/). Both build locally. Source tags, including the chart default `lane-astra`, do not identify an accessible remote image. Never substitute a different build for a tested digest.

## Local kit

The local Kubernetes evaluation kit pairs the chart and image built together from `{{build}}`. The following SHA-256 values belong only to that kit. A later distribution can have the same version string and different contents. Verify its origin independently.

| Artifact | SHA-256 |
| --- | --- |
| `{{kit}}.tar.gz` | `{{kitSha}}` |
| `SHA256SUMS` | `{{sumsSha}}` |
| Helm package `lane-{{version}}.tgz` | `{{chartSha}}` |
| OCI archive `lane-{{version}}.oci.tar` | `{{ociSha}}` |
| Multi-platform image index | `{{imageDigest}}` |

Compare the chart archive checksum to a trusted reference. The registry’s chart manifest has a separate digest. Deploy the **image index** digest after checking the destination. The archive includes Linux amd64 and arm64 builds and the kit includes software inventories. See [transfer instructions](~/docs/disconnected/).

## Older kit warning

An earlier transfer kit from `{{olderBuild}}` also reports {{version}}. Its image index is `sha256:{{olderImage}}`. **Do not use it for the workflow shown here.** That chart lacks the generated integration-key Secret expected by the current installation check. The build predates named delegation, managed Git connections, and the current review rules. Keep the chart, image and recovery instructions from the same build.

## Verification record

| Exercise | Observed result |
| --- | --- |
| Local evaluation | Started the disposable tour, authenticated, opened the migration plan, and removed the sample. Persistent Compose retained administrator access across a stop and restart after bootstrap removal. |
| Kubernetes | Built the image, loaded a fresh kind cluster, deployed the chart, passed Helm’s test, and completed setup and sign-in over port forwarding. |
| Packaged cluster | The matching local kit passed TLS ingress, split and combined modes, migration and runtime roles, MCP failover, a rejected migration, restore to a fresh database, and standalone product upgrades in kind. |
| Database | PostgreSQL {{postgres}} accepted an owner migration and a runtime schema check over verified TLS. A mismatched hostname failed. |
| Identity | [Real Keycloak browser flow](~/docs/keycloak/#what-passed) including group mapping and denial cases. |
| Work and Git | Local Gitea, a named MCP agent, test status, human approval on a synthetic account, separate provider merge, then issue completion. |
| Packaging | Checked all files in the evaluation kit, the kit digest, both image architectures, digest preservation in a loopback registry, and a byte-identical Helm package after transfer. |

## Before a rollout

Rehearse backups, a full upgrade and a rollback with representative data. Validate the production ingress, CA rotation, private registry, identity policies, clients, and failure handling. No live Amazon RDS, public publication, or full disconnected deployment was tested here. Evaluate your own security and accreditation requirements before admitting sensitive work.
