# Install with Helm

Deploy Work and Docs on Kubernetes {{minKubernetes}}+ with Helm 3 (OCI enabled) or Helm 4 and an existing PostgreSQL {{postgres}} database.

[Prepare the namespace and database Secret](~/docs/deployment/#prepare-the-namespace). The default chart creates two internal Services and a random `admin` password.

- For [Ingress or Gateway](~/docs/deployment/#choose-a-route) or a [private database CA](~/docs/postgresql/#mount-a-trust-bundle), add `-f lane-values.yaml` with those settings.
- To [provide the password](~/docs/deployment/#admin-password), add `--set admin.existingSecret=my-lane-admin`.

```bash
{{helm.sh}}
```

The chart pins the same image as the Compose bundle. To use a mirror, download the [chart]({{downloadURL}}/lane-{{version}}.tgz) and [image archive]({{downloadURL}}/lane-{{version}}.oci.tar), then [install from a local chart](~/docs/deployment/#install-a-local-chart).

## Open Lane

Once both deployments are ready, run `helm test lane -n lane`. Look for `Succeeded` in the test results.

With the default install, route one HTTPS hostname to the two Services in `lane`. Keep the original paths.

| Path | Service |
| --- | --- |
| `/api/docs` and everything below it | `lane-docs:80` |
| All other paths | `lane-work:80` |

With [combined mode](~/docs/deployment/#combined-with-ingress), send all traffic to `lane-all:80`.

## Sign in

On a new database, sign in as `admin` over HTTPS. Read the generated password in a private terminal or use the password from your own Secret.

```bash
{{admin.sh}}
```

Change it in **Settings → Account**, then [disable the initial Secret](~/docs/deployment/#finish-setup). Existing installations keep their accounts and passwords.

## Uninstall

Back up the database and the integration key before removing Lane.

```bash
helm uninstall lane -n lane
```

Helm leaves PostgreSQL, `lane-secrets` and the retained `lane-integrations` Secret in place. Keep the key with your [recovery materials](~/docs/recovery/).
