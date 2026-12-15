# Release status

Lane {{version}} uses the same version for the app and Helm chart. Public downloads are pending. The links below point to the planned release locations.

## Availability

Find the [source on GitHub]({{sourceURL}}) and the [v{{version}} release]({{releaseURL}}). As of **{{checked}}**, anonymous GitHub requests returned 404 and the registry denied anonymous pulls. Until publication, use a checkout or kit you already have access to.

| Release file | Intended use |
| --- | --- |
| [Helm chart]({{downloadURL}}/lane-{{version}}.tgz) | [Install with Helm](~/docs/kubernetes/). The OCI chart address is `{{chartRef}}`. |
| [Container image]({{downloadURL}}/lane-{{version}}.oci.tar) | Mirror the Linux amd64 and arm64 images. The registry tag is `{{imageRepo}}:{{version}}`. |
| [Compose bundle]({{downloadURL}}/lane-compose-{{version}}.tar.gz) | [Run a persistent installation](~/docs/local/#persistent-install) with Docker Compose. |
| [Checksums]({{downloadURL}}/SHA256SUMS) and [image digest]({{downloadURL}}/lane-{{version}}.digest) | [Verify a transfer](~/docs/disconnected/#verify-the-kit) before importing files. |

Lane uses the [Apache-2.0 license](~/license.txt). There’s no activation key or self-hosted license fee. You supply hosting and operations. **Open Lane** leads to an existing workspace that may require sign-in.

## Source evaluation

The product tour and local kit use `astra` revision `{{build}}`. The Compose, Keycloak and optional kind examples ran at `{{source}}`. The changes between these revisions affect the UI, tests and documentation.

Use the [Compose tour](~/docs/local/) or [disposable Kubernetes cluster](~/docs/local/#local-cluster) from the checkout root. Both need access to base images and dependency feeds. The source chart’s default image name, `lane-astra`, refers to a local build.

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
| Helm install | Pulled the chart from a loopback OCI registry into a fresh kind cluster. Helm’s test passed for both default services and for a local chart with combined Ingress. The optional source example also passed setup and login over port forwarding. |
| Packaged cluster | The matching local kit passed TLS ingress, split and combined modes, migration and runtime roles, MCP failover, a rejected migration, restore to a fresh database, and standalone product upgrades in kind. |
| Database | PostgreSQL {{postgres}} accepted an owner migration and a runtime schema check over verified TLS. A mismatched hostname failed. |
| Identity | [Real Keycloak browser flow](~/docs/keycloak/#what-passed) including group mapping and denial cases. |
| Work and Git | Local Gitea, a named MCP agent, test status, human approval on a synthetic account, separate provider merge, then issue completion. |
| Packaging | Checked all files in the evaluation kit, the kit digest, both image architectures, digest preservation in a loopback registry, and a byte-identical Helm package after transfer. |

## Before a rollout

Rehearse backups, a full upgrade and a rollback with representative data. Validate the production ingress, CA rotation, private registry, identity policies, clients and failure handling. The checks did not include live Amazon RDS, a public registry install or a fully disconnected deployment. Evaluate your own security and accreditation requirements before admitting sensitive work.
