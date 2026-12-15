# Install with Helm

Deploy Work and Docs on Kubernetes {{minKubernetes}}+ with Helm 3 (OCI enabled) or Helm 4 and an existing PostgreSQL {{postgres}} database.

First [prepare the namespace and database Secret](~/docs/deployment/#prepare-the-namespace). Then install the chart.

```bash
{{helm.sh}}
```

**Public access pending.** The [chart]({{downloadURL}}/lane-{{version}}.tgz) and [image]({{downloadURL}}/lane-{{version}}.oci.tar) will be available with [v{{version}}]({{releaseURL}}). If you already have the package, [install from a local chart](~/docs/deployment/#install-a-local-chart).

## Open Lane

Once both deployments are ready, run `helm test lane -n lane`. Look for `Succeeded` in the test results.

Route one HTTPS hostname to the two services in the `lane` namespace. Keep the original paths.

| Path | Service |
| --- | --- |
| `/api/docs` and everything below it | `lane-docs:80` |
| All other paths | `lane-work:80` |

Use the [Gateway example](~/docs/deployment/#split-with-gateway-api) for this layout. For a single service, choose [combined mode with Ingress](~/docs/deployment/#combined-with-ingress) at install time.

Open your HTTPS address, enter `LANE_BOOTSTRAP_TOKEN` from `lane-secrets` and create the first administrator. Once Home loads, [remove the setup token](~/docs/deployment/#finish-setup).

## Uninstall

Back up the database and the integration key before removing Lane.

```bash
helm uninstall lane -n lane
```

Helm leaves PostgreSQL, `lane-secrets` and the retained `lane-integrations` Secret in place. Keep the key with your [recovery materials](~/docs/recovery/).
