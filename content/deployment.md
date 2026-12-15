# Production deployment

Use an existing PostgreSQL database and one HTTPS origin. Start with a combined deployment unless Work and Docs need different replica counts.

## Prepare the namespace

These examples assume Kubernetes {{minKubernetes}}+, Helm 3 or 4, the [verified local chart](~/docs/release/), a mirrored image, and DNS and TLS for `lane.example.org`. Replace the example host, cluster settings, and registry with yours. Check your kubectl context before creating resources.

1. Prepare [database access](~/docs/postgresql/). For this example the schema owner URI uses verified TLS and resides in `/private/database-url` with no trailing newline.
2. Use a secret manager in production. For a manual install, use a private directory with restricted permissions. Keep Secrets out of values files, Git, shell arguments, and logs. Apply namespace RBAC to Secret reads, workload creation, exec, and Helm release history.
3. Create the namespace and an initial Secret. Use a fresh setup file. Do not replace an existing token during a retry.

```bash
kubectl config current-context
kubectl create namespace lane
umask 077
openssl rand -hex 32 | tr -d '\n' > /private/bootstrap
kubectl -n lane create secret generic lane-secrets \
  --from-file=DATABASE_URL=/private/database-url \
  --from-file=LANE_BOOTSTRAP_TOKEN=/private/bootstrap
```

If your server uses a private CA, [create the trust ConfigMap](~/docs/postgresql/#mount-a-trust-bundle) and add `caConfigMap: lane-ca` to the values below. For a separate migration owner, use [job mode](~/docs/postgresql/#separate-migration-access).

## Combined with Ingress

Save the following as `lane-values.yaml`. This example uses the [local kit image digest](~/docs/release/#local-kit) after a digest-preserving mirror. Create the TLS Secret in the Lane namespace and select your installed ingress class. Add `imagePullSecrets` if your registry needs authentication.

```yaml
deploymentMode: combined
publicURL: https://lane.example.org
secureCookie: true
existingSecret: lane-secrets
image:
  repository: registry.example.org/platform/lane
  digest: sha256:{{imageDigest}}
work:
  replicas: 2
ingress:
  enabled: true
  className: traefik
  host: lane.example.org
  tlsSecret: lane-tls
```

Use the packaged chart from the kit directory. Bind your HTTPS listener to `lane-all:80` and enforce TLS at the edge. Preserve the external Host, paths, cookies, Authorization header, and callback queries. Support request bodies of at least 24 MiB and timeouts long enough for imports. Redact secrets and authorization codes in access logs.

```bash
helm install lane ./lane-{{version}}.tgz -n lane \
  -f lane-values.yaml --wait --timeout 8m
helm test lane -n lane
kubectl -n lane get pods,services
```

## Finish setup

Confirm that `/readyz` returns HTTP 200 over the assigned route. It checks the database pool. Use `/livez` for liveness. Open the public origin, read the setup token privately, and create a local administrator. Remove the bootstrap entry from the secret manager or patch the manually created Secret, then restart every affected deployment.

```bash
kubectl -n lane patch secret lane-secrets --type=json \
  -p='[{"op":"remove","path":"/data/LANE_BOOTSTRAP_TOKEN"}]'
kubectl -n lane rollout restart deployment/lane-all
kubectl -n lane rollout status deployment/lane-all
```

Dispose of the temporary setup file per site policy. Test a fresh login. Record the organization ID under **Settings → Identity**. Keep a recovery path before adding [Keycloak](~/docs/keycloak/).

Helm generates and retains `lane-integrations` using cluster lookup. Protect this Secret and its history. For offline rendering set `generateIntegrationKey: false` and supply `LANE_INTEGRATION_KEY` as 64 random hexadecimal characters in `lane-secrets` before first install. Keep the same key for every replica and future upgrade.

## Split with Gateway API

Split is the chart default. Replace the ingress stanza and mode with the following, retaining the common image and origin settings. Use a Gateway API v1 controller and an existing HTTPS listener that accepts routes from the Lane namespace. TLS terminates on that Gateway.

```yaml
deploymentMode: split
ingress:
  enabled: false
httpRoute:
  enabled: true
  parentRefs:
    - name: internal
      namespace: networking
      sectionName: https
docs:
  replicas: 2
```

Send `/api/docs` and its descendants to `lane-docs:80` and all other paths, including MCP and OAuth discovery, to `lane-work:80`. Keep one public origin. Do not strip prefixes. Both use the same database. Restart both after Secret or CA changes. Disable one product only in split mode and send all traffic to the remaining Service.

## Scaling and operations

- Combined mode takes sizing from `work`. Split mode uses `work` and `docs` independently. Fixed replicas are the default. A minimum of two adds a disruption budget. Verify node or zone placement and database availability separately.
- For CPU autoscaling, configure resource requests, a functioning metrics API, and `work.autoscaling.enabled` or `docs.autoscaling.enabled`. Set minimums, maximums, and `targetCPU` from measurements. [Size database pools](~/docs/postgresql/#budget-connections) for both maxima plus surge.
- Set the drain interval to cover endpoint propagation. Readiness drops before shutdown. Keep internal metrics on private TCP 9090 with the separate metrics Secret if enabled.
- Before a version change, [stop every writer and rehearse restoration](~/docs/recovery/#coordinated-upgrade). The combined Ingress and split HTTPRoute examples passed Helm rendering. Use them as configuration examples. The [local cluster test](~/docs/kubernetes/#what-passed) used port forwarding.
