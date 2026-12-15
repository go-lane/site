# Backups and upgrades

Keep a restorable PostgreSQL snapshot, the matching installation key, the original versioned binaries, and a record of deployment and identity settings.

## Back up the installation

Choose a recovery point and a recovery time objective. PostgreSQL holds files as well as work records. Back up the matching `LANE_INTEGRATION_KEY` separately. Preserve a legacy repository key during migration if one exists. Protect your credential store, Helm history, TLS material, and identity configuration.

From a persistent Compose checkout with a running database, use an empty destination in a private backup directory. The first command creates a custom archive and reads its directory. The second restores into a **new** database on that server and checks its user count. Run the restore only on a suitable rehearsal host with space for another database.

```bash
./scripts/backup.sh /private/lane.dump
./scripts/restore.sh /private/lane.dump
```

The restore script prints the new database name. It leaves the application on the original database. On a replacement Compose host, restore the project settings securely and start just `docker compose up -d --wait db` before loading the archive. Switch `LANE_DB_NAME` in the isolated installation only after reviewing the restored data.

For managed PostgreSQL, plan snapshots and WAL retention. A logical alternative uses protected libpq service definitions. Pre-create an empty restore target and connect to it as the schema owner. Reapply restricted runtime grants after restoring without ACLs.

```bash
umask 077
pg_dump --dbname=service=lane_backup -Fc --no-owner --no-acl -f /private/lane.dump
pg_restore --dbname=service=lane_rehearsal --single-transaction \
  --no-owner --no-acl /private/lane.dump
```

## Prepare a restored copy

Keep traffic, outbound sync, automation, and incoming webhooks closed. A snapshot can revive revoked credentials or undo offboarding. Check database host, schema, and name independently. On an **isolated {{version}} restore only**, point `DATABASE_URL` at the copy and run the matching binary with the expected database name. This operation intentionally invalidates access.

```bash
lane -prepare-restore lane_rehearsal
```

The command checks the name and migration ledger. It revokes browser, API and agent sessions, cancels pending flows and invitations, clears provider credentials, webhook secrets and the wrapped data key, pauses managed sync, and hides managed activity. It records `restore.prepared`. Passwords, provider bindings, memberships, policies, historical records, and write receipts remain. Compare them with current access records before reopening.

Verify users, groups, denial of private data, attachments, page revisions, linked issues, and a two-person edit. Rotate manual hook secrets, reauthorize providers and clients, and check audiences before enabling delivery. Record elapsed restore time and the newest recovered transaction.

## Coordinated upgrade

**Stop all writers for {{version}}.** Older servers can bypass new identity and suspension rules. Do not mix application versions across the schema change. Rehearse on an isolated restore first.

1. Keep the previous chart, image digest, values, installation key, database backup, and recovery instructions. Ask editors to reach **Saved** and export any offline drafts.
2. Close access, stop integration deliveries and external writers, then use the **target** chart with complete reviewed values to suspend the release. For Compose, stop the Lane service and leave PostgreSQL running.

```bash
helm upgrade lane ./lane-{{version}}.tgz -n lane -f lane-values.yaml \
  --set suspended=true --wait --timeout 8m
kubectl -n lane get pods
```

3. Confirm every old writer has exited. Suspension scales down the chart’s deployments, removes its autoscalers and disruption budgets, skips migration hooks and preserves Services. It cannot stop outside writers. Take and verify a final backup.
4. Start the target version using your chosen [migration mode](~/docs/postgresql/#separate-migration-access). Ensure the previous key remains available. For Compose use the matching new launcher in the same project.

```bash
helm upgrade lane ./lane-{{version}}.tgz -n lane -f lane-values.yaml \
  --set suspended=false --wait --timeout 8m
helm test lane -n lane
```

5. Check readiness, restricted roles, a fresh login, a second editor, and approval rules. Refresh browsers before admitting users. Re-enable integrations one at a time.

A single-node kind rehearsal with the [matching local kit](~/docs/release/#local-kit) tested suspension, a failed migration with restricted permissions, and a restore to a fresh database. It verified that restored credentials were revoked, then signed in again and checked linked records. Test production-sized data and your own rollback window separately.

## Roll back safely

Keep traffic closed if migration or verification fails. Inspect migration logs and role grants. Stop new writers. Restore the **pre-upgrade** snapshot into a separate database, then restore matching credentials and old binaries under that release’s recovery procedure. Never assume Helm rollback reverses SQL. Reconcile later edits, identity changes, pending deliveries, and automation before reopening.
