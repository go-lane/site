# PostgreSQL and Amazon RDS

Use one PostgreSQL {{postgres}} database for Work and Docs. Keep application data on a private endpoint and verify both the server certificate chain and its hostname.

## Create a database

Start with a dedicated database and a role that owns it. A DBA can use the following in psql on an existing server. Set credentials at the password prompts using a secret manager. Run database creation outside a transaction. On managed services, use an operator allowed to create roles and assign ownership.

```sql
CREATE ROLE lane_owner LOGIN;
\password lane_owner
CREATE DATABASE lane OWNER lane_owner;
\connect lane
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT USAGE, CREATE ON SCHEMA public TO lane_owner;
```

The simplest installation connects as `lane_owner` and applies migrations at startup under a transaction lock. For a runtime account without DDL, [split these roles](#separate-migration-access) before the first migration. Do not give Lane a cluster superuser credential.

## Choose the endpoint

Use these as connection templates. Replace the host, port, and `ENCODED_PASSWORD` through your secret manager. Percent-encode reserved characters **in user and password components**. Store the single-line URI without a trailing newline. Never paste the resolved value into a command line.

For a certificate already trusted by the Lane image, use the system roots.

```text
postgresql://lane_owner:ENCODED_PASSWORD@writer.db.example.org:5432/lane?sslmode=verify-full&pool_max_conns=10
```

For the examples below with `sslrootcert`, [mount the CA bundle](#mount-a-trust-bundle) and add `--set caConfigMap=lane-ca` to the Helm command.

### In-cluster Service

Use the writer Service. In this example it is `pg-rw` in namespace `data`, with the cluster domain `cluster.local`. Confirm the full Service DNS name is in the certificate. Allow DNS and TCP 5432 between the namespaces.

```text
postgresql://lane_owner:ENCODED_PASSWORD@pg-rw.data.svc.cluster.local:5432/lane?sslmode=verify-full&sslrootcert=/etc/lane/ca/db.pem&pool_max_conns=10
```

If a PostgreSQL operator already provides a complete URI, verify its TLS options and put the Secret in the Lane namespace. Point the chart at its actual key.

```yaml
database:
  existingSecret: lane-postgres
  key: uri
caConfigMap: lane-ca
```

### External PostgreSQL

Use a stable writer endpoint reachable from the Pod network. Set host-based access to allow only the required source addresses, role and database. Validate the DNS name through any failover or proxy layer.

```text
postgresql://lane_owner:ENCODED_PASSWORD@writer.db.example.org:5432/lane?sslmode=verify-full&sslrootcert=/etc/lane/ca/db.pem&pool_max_conns=10
```

### Amazon RDS for PostgreSQL

1. In **RDS → Databases**, choose the writable DB instance. Copy **Endpoint** and **Port** from **Connectivity & security**. Use the exact endpoint, without a scheme. Avoid an IP address or a private alias that is missing from the certificate. See [AWS connection instructions](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_ConnectToPostgreSQLInstance.html).
2. Verify VPC routing and DNS from the cluster, including peering or private connectivity if needed. Restrict inbound database traffic to the relevant security group or actual client network on the configured port. Keep the instance private.
3. Create the application database and roles with the RDS administrator. If ownership assignment is restricted, grant the provisioning role membership in the owner role for provisioning under your DBA policy. Never give the application the master account.
4. Acquire the appropriate [AWS regional or global root bundle](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/UsingWithRDS.SSL.html) over a trusted channel. Mount it as `db.pem`. Plan for CA rotation and test new connections before cutover. Server-side encryption enforcement alone does not authenticate the server to Lane. Follow [AWS TLS verification guidance](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/PostgreSQL.Concepts.General.SSL.html).

```text
postgresql://lane_owner:ENCODED_PASSWORD@lane.abcdefghijkl.us-east-1.rds.amazonaws.com:5432/lane?sslmode=verify-full&sslrootcert=/etc/lane/ca/db.pem&pool_max_conns=10
```

## Mount a trust bundle

The chart mounts keys in `caConfigMap` as files under `/etc/lane/ca` on app and migration Pods. Use a ConfigMap only for public CA certificates. Never put a private key there. Keep the file names aligned with the URI.

```bash
kubectl -n lane create configmap lane-ca --from-file=db.pem=/private/db-ca.pem
```

Add `caConfigMap: lane-ca` to your Helm values. The default installation reads `DATABASE_URL` from [lane-secrets](~/docs/deployment/#prepare-the-namespace). Restart the workloads after changing credentials or certificates.

### Use a separate database Secret

Skip this if you use the default Secret or your operator supplies a URI. Otherwise, create `lane-postgres` from a protected file.

```bash
kubectl -n lane create secret generic lane-postgres --from-file=uri=/private/database-url
```

Use the [database values](#in-cluster-service) to point at this Secret. Keep `lane-secrets` for optional identity settings, and omit its `DATABASE_URL` entry.

### Check the connection

With a protected libpq service definition and password file, test from a network matching the workload. Use the same DNS name, database, CA and `sslmode=verify-full`. Omit the pgx-only `pool_max_conns` option for psql.

```bash
psql service=lane -c '\conninfo'
```

Confirm the expected database, role and TLS connection. Test that a wrong hostname or CA fails. [PostgreSQL TLS modes](https://www.postgresql.org/docs/17/libpq-ssl.html) explain why encryption alone is insufficient.

## Separate migration access

For job mode, run the following in the Lane database as the DBA before the first migration. Ensure the schema owner creates all Lane objects. [Default privileges](https://www.postgresql.org/docs/17/sql-alterdefaultprivileges.html) affect future objects made by that role.

```sql
CREATE ROLE lane_runtime LOGIN;
\password lane_runtime
GRANT USAGE ON SCHEMA public TO lane_runtime;
```

Grant the runtime role access to objects the owner will create.

```sql
ALTER DEFAULT PRIVILEGES FOR ROLE lane_owner IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO lane_runtime;
ALTER DEFAULT PRIVILEGES FOR ROLE lane_owner IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO lane_runtime;
ALTER DEFAULT PRIVILEGES FOR ROLE lane_owner IN SCHEMA public
  GRANT EXECUTE ON FUNCTIONS TO lane_runtime;
```

Use two Secret URIs. Set `lane-postgres` to the runtime user and `lane-owner` to the owner. Both Secrets must exist before install. The migration hook receives the database settings and CA files. Give Helm more time than the job deadline.

```yaml
database:
  existingSecret: lane-postgres
  key: uri
migrations:
  mode: job
  existingSecret: lane-owner
  key: uri
  deadlineSeconds: 300
```

After the first migration, run the following as owner. Grant corresponding access to existing objects explicitly when converting or restoring. Validate `lane -check-schema` with the runtime role before opening access.

```sql
REVOKE INSERT, UPDATE, DELETE ON lane_migrations FROM lane_runtime;
```

If hooks are disabled, run the matching binary with `-migrate` and the owner URI separately. Use `migrations.mode: check`. Missing, pending, or unknown revisions stop startup. A migration lock cannot protect you from older active writers.

## Budget connections

Lane uses pgx pools per process. Set the cap explicitly in the URI. For example, four Work replicas and two Docs replicas, plus one surge Pod each, at ten connections per Pod need room for **80 application connections**. Add migration, maintenance, backup, monitoring, and reserved slots. Use HPA maxima and the actual rollout policy. Inspect pool waits and database load before increasing caps.

A local PostgreSQL {{postgres}} container with a test DNS alias and private CA passed an owner migration and runtime schema check over verified TLS. A mismatched hostname was rejected. The Kubernetes Service and external endpoints are configuration examples. No live Amazon RDS instance was provisioned.
