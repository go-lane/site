# Production deployment

Choose one HTTPS hostname for Lane. Use the default split deployment to scale Work and Docs independently, or serve both from a single Deployment.

## Prepare the namespace

Check your kubectl context. If the `lane` namespace doesn’t exist, create it.

```bash
kubectl create namespace lane
```

Create `lane-secrets` with a `DATABASE_URL` key containing the [PostgreSQL URI](~/docs/postgresql/#choose-the-endpoint). Use verified TLS and a schema owner for automatic migrations. Supply the URI through your secret manager or a private file without a trailing newline.

```bash
kubectl -n lane create secret generic lane-secrets \
  --from-file=DATABASE_URL=/private/database-url
```

For a [private CA](~/docs/postgresql/#mount-a-trust-bundle), [separate migration role](~/docs/postgresql/#separate-migration-access) or [chart-managed route](#choose-a-route), prepare your values file before you [install the chart](~/docs/kubernetes/).

## Admin password

On an empty database, Helm supplies a random password for `admin` in `<release>-initial-admin-secret`. [Read it after installation](#finish-setup).

To use your own password, create a Secret with a different name in the same namespace. Use 12–72 bytes of UTF-8 text without line breaks. Add these settings to your Helm values before the first install.

```yaml
admin:
  existingSecret: my-lane-admin
  passwordKey: password
```

Use an existing Secret for GitOps or offline rendering. Keep passwords out of values, Git and command arguments. Lane ignores the initial password once a workspace exists.

## Choose a route

To let the chart configure routing, save **one** of the following examples as `lane-values.yaml`. Replace the hostname and controller settings. Add `-f lane-values.yaml` to the [Helm command](~/docs/kubernetes/).

### Combined with Ingress

Create a TLS Secret named `lane-tls` in the Lane namespace and select your ingress class. This example routes every request to `lane-all:80`.

```yaml
deploymentMode: combined
publicURL: https://lane.example.org
ingress:
  enabled: true
  className: traefik
  host: lane.example.org
  tlsSecret: lane-tls
```

### Split with Gateway API

Use a Gateway API v1 controller and an HTTPS listener that accepts routes from the Lane namespace. The chart generates the [two service routes](~/docs/kubernetes/#open-lane). TLS terminates at the Gateway.

```yaml
publicURL: https://lane.example.org
httpRoute:
  enabled: true
  parentRefs:
    - name: internal
      namespace: networking
      sectionName: https
```

For either option, enforce HTTPS at the edge. Preserve the external Host, paths, cookies, Authorization header and callback queries. Allow at least 24 MiB per request and enough time for imports. Redact secrets and authorization codes in access logs.

## Install a local chart

Use this instead of the registry command if you have the [packaged chart and matching image](~/docs/release/#local-kit). Place `lane-values.yaml` beside the chart. For a mirror, set `image.repository` to the [internal image path](~/docs/disconnected/#mirror-images-and-chart) without a tag. Keep the verified digest and add `imagePullSecrets` if required.

```bash
helm install lane ./lane-{{version}}.tgz -n lane -f lane-values.yaml --wait
```

Run `helm test lane -n lane`. Check that `/readyz` returns HTTP 200 on your HTTPS origin. Readiness checks the database pool. Use `/livez` for liveness.

## Finish setup

For a release named `lane`, read the generated password in a private terminal. If you [provided a Secret](#admin-password), use its password instead.

```bash
{{admin.sh}}
```

Sign in as `admin` over HTTPS. Change the password in **Settings → Account** and verify a new sign-in. Set `admin.enabled=false` on subsequent upgrades. On the next upgrade Helm removes its generated Secret and stops passing the password to Lane. An external Secret stays under your control.

Record the organization ID under **Settings → Identity** before adding [Keycloak](~/docs/keycloak/).

## Protect the installation key

Helm generates and retains `lane-integrations`. Back it up separately from PostgreSQL. Restrict access to Secrets, Helm history, workload creation and Pod exec.

For offline rendering, set `generateIntegrationKey: false` and provide `LANE_INTEGRATION_KEY` in `lane-secrets` as 64 random hexadecimal characters before first install. Keep the same key for every replica and future upgrade.

## Scaling and operations

- Combined mode takes sizing from `work`. Split mode uses `work` and `docs` independently. Fixed replicas are the default. A minimum of two adds a disruption budget. Verify node placement and database availability separately.
- For CPU autoscaling, configure resource requests, a metrics API and `work.autoscaling.enabled` or `docs.autoscaling.enabled`. Choose minimums, maximums and `targetCPU` from measurements. [Size connection pools](~/docs/postgresql/#budget-connections) for both maxima plus surge.
- Set the drain interval to cover endpoint propagation. Readiness drops before shutdown. Keep metrics on private TCP 9090 with the separate metrics Secret if enabled.
- Before upgrading, [stop every writer and rehearse restoration](~/docs/recovery/#coordinated-upgrade).
