# Run Lane on your infrastructure

Start with a disposable workspace, deploy to a cluster, or prepare the files you need before crossing a network boundary.

[routes]

## Before you install

Lane {{version}} is licensed under [Apache-2.0](~/license.txt). There’s no self-hosted license fee, activation key, or required vendor account. You run the service and its database.

**Public downloads are pending.** The [source repository]({{sourceURL}}) and [v{{version}} release]({{releaseURL}}) are the planned locations. If you already have a checkout or a transfer kit, check [versions and digests](~/docs/release/) before installation.

## What to run

A Go binary serves the web client and API. PostgreSQL holds issues, documents, attachments, permissions, sessions, and audit records. Keep the installation key in separate protected storage. There’s no required cache service or shared file system.

| Decision | Start here |
| --- | --- |
| Where will the data live? | [PostgreSQL, including Amazon RDS](~/docs/postgresql/) |
| Who can sign in? | [Local setup](~/docs/local/#persistent-install) or [Keycloak OIDC](~/docs/keycloak/) |
| What needs network access? | [Runtime connections](~/docs/disconnected/#runtime-connections) |
| Can we roll back? | [Backups and upgrades](~/docs/recovery/) |

## Run a pilot

Use synthetic records first. [Create a project](~/docs/project/), [write a decision](~/docs/documents/), then link an issue to a [Git pull request](~/docs/git/). Give a [named agent](~/docs/agents/) one project and test the [human review rule](~/docs/reviews/) with two accounts.

Before bringing in real data, verify denial with an unauthorized user, restore a backup to an isolated database, and check which integrations remain available under your network policy. The [sample workspace](~/#tour) shows the workflow without a sign-in.
