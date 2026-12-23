# Sign in with Keycloak

Connect Lane to a fresh Keycloak {{keycloak}} realm using OpenID Connect, a confidential client, and authorization code flow with S256 PKCE.

## Keep a recovery path

Start with a [working Lane installation](~/docs/deployment/), a separate local administrator, and administrative access to an empty test realm or a fresh [Keycloak server](https://www.keycloak.org/getting-started/getting-started-docker). Keep the local admin signed in. Save the organization ID from **Settings → Identity**. Test in another browser profile.

The walkthrough uses the following lab origins. Replace them consistently for your deployment. The browser must reach both HTTPS sites and every Lane replica must trust and reach Keycloak. The basic HTTP-only Keycloak development command needs TLS termination for this setup.

| Setting | Lab value |
| --- | --- |
| Lane public origin | `https://lane.test:18444` |
| Keycloak base | `https://id.test:18443` |
| Realm | `engineering` |
| Client ID | `lane` |
| Issuer | `https://id.test:18443/realms/engineering` |

## Create the realm and client

1. In the Keycloak administration console, open the realm selector, choose **Create realm**, enter `engineering`, and create it. Stay in this realm. Leave self-registration disabled.
2. Open **Clients → Create client**. Choose **OpenID Connect**, set **Client ID** to `lane`, and continue.
3. Enable **Client authentication** and **Standard flow**. Disable implicit flow, direct access grants, and service accounts. Leave authorization services off. Require **PKCE method** `S256` in client capability or advanced settings. Save.
4. Register exactly the **Valid redirect URI** below, including the port. Leave wildcard origins and redirect patterns out. No browser token exchange or custom web origin is needed. Save the client.

```text
https://lane.test:18444/api/oidc/callback
```

5. On **Credentials**, use a client ID and secret. Transfer the generated secret directly to your protected store. Keep it out of screenshots, Git, Helm values, and shell history.
6. Ensure the built-in `email` client scope supplies `email` and boolean `email_verified` in the **ID token**. Lane requests `openid email`. It does not query UserInfo. Use only `lane` as ID-token audience.

From a trusted client on the Lane network, inspect the [discovery document](https://www.keycloak.org/securing-apps/oidc-layers). Its issuer must match the table exactly. Authorization, token, and signing-key URLs must all use HTTPS. Backend calls reject redirects.

```bash
curl -fsS https://id.test:18443/realms/engineering/.well-known/openid-configuration
```

## Create the test user

In **Users → Create new user**, create `sam` with first and last names and `sam@lab.test`. Enable the account. For this controlled fixture mark the address verified and set a private, non-temporary test password on **Credentials**. In production establish ownership through a real verification process and enforce MFA at Keycloak.

The first sign-in binds the issuer and subject to the verified address. Choose an address different from any existing local user. A changed provider or subject cannot take over an existing account.

## Map groups if needed

1. In the realm, create a `platform` group under **Groups**. Add Sam using the user’s **Groups** tab.
2. Under **Clients → lane → Client scopes**, open the dedicated client scope, then **Mappers → Configure a new mapper** or **Add mapper → By configuration**. Choose **Group Membership**.
3. Name the mapper `team`, set **Token Claim Name** to `groups`, disable **Full group path**, and enable **Add to ID token**. Save. Expect a top-level string array such as `["platform"]`. A dedicated mapper needs no extra requested scope.
4. In Lane, after configuring the issuer, choose **Settings → Groups → New group**. Name the group Platform and set **OIDC group name** to exactly `platform`. Grant private collection access deliberately. Mapping syncs membership at each successful sign-in. A manual group stays independent.

Case and leading slashes matter. With full paths enabled, match the complete path instead. Use `LANE_OIDC_GROUPS_CLAIM` for a different top-level key. If using an optional client scope, add its name to the space-separated `LANE_OIDC_SCOPES`. Check [Keycloak’s administration guide](https://www.keycloak.org/docs/latest/server_admin/index.html) for client scopes and mappers.

## Configure Lane

Set `publicURL: https://lane.test:18444` and `secureCookie: true` in the Helm values used for the lab. For the [two-service Compose setup]({{sourceURL}}/blob/v{{version}}/docs/operations.md#build-from-source-or-use-the-offline-bundle), use `LANE_PUBLIC_URL` and `LANE_SECURE_COOKIE=true` behind your HTTPS proxy. Preserve the external Host and callback query. Supply the issuer CA in [the trust bundle](~/docs/postgresql/#mount-a-trust-bundle) if privately issued.

Add these settings to the existing `lane-secrets` Secret through your secret manager. For the two-service setup, use the same names in the protected `.env` file and rerun `{{start.sh}}`.

| Key | Value |
| --- | --- |
| `LANE_OIDC_ISSUER` | `https://id.test:18443/realms/engineering` |
| `LANE_OIDC_CLIENT_ID` | `lane` |
| `LANE_OIDC_CLIENT_SECRET` | The secret from **Clients → lane → Credentials** |
| `LANE_OIDC_GROUPS_CLAIM` | `groups` if you enabled the group mapper |

Keep `LANE_OIDC_TRUST_EMAIL` unset. An explicit false claim fails even with the override enabled.

### Update a Secret manually

If you manage the Secret yourself, put only the OIDC settings in a private `/private/lane-oidc.env` file, one `KEY=value` per line without quotes. Run this in a private terminal. The merge keeps the existing database and integration keys.

```bash
kubectl -n lane create secret generic lane-secrets --dry-run=client -o json \
  --from-env-file=/private/lane-oidc.env | \
  kubectl -n lane patch secret lane-secrets --type=merge --patch-file=/dev/stdin
```

### Restart Lane

Apply any changed Helm values. After updating the Secret, restart all deployments for this release. Wait for every replica to become ready.

```bash
{{restart.sh}}
```

## Provision and sign in

1. Under **Settings → Identity**, confirm OIDC is enabled. Keep **Pre-provisioned accounts only** and local sign-in enabled. Under **People → Add person**, choose **OIDC**, enter Sam’s exact address and name, and select the intended role. Use a separate SSO administrator to test admin access.
2. If you created the group mapper, require `platform` in the SSO group restrictions. This affects **all SSO users**, including administrators. Saving changed restrictions revokes SSO credentials and clears pending requests. Keep the local fallback.
3. In another profile open Lane and choose **Continue with SSO**. Check the issuer, sign in as Sam, and expect a return to Lane. Verify the account, role, Platform membership, and visibility of one restricted project. Check that your local administrator still works.
4. Repeat in a fresh profile with a verified but unprovisioned user, an unverified user, and a provisioned user outside the required group. Each must be denied. Verify the group restriction only if configured.

## Choose enrollment policy

**Review** queues eligible new users in **People**. The administrator approves or rejects the request. Approved people sign in again and receive the selected default role, initially viewer. **Automatic** enrolls every eligible verified identity on sign-in. With no restrictions this may admit the entire realm. Keep enrollment closed until that choice is deliberate.

Every nonempty restriction list must match. One match within each list suffices. Use the organization SSO link under **Identity** for first-time access to a multi-organization instance. Offboard in Lane as well as Keycloak. Upstream account changes do not immediately revoke Lane credentials.

## Troubleshoot sign-in

| Symptom | Check |
| --- | --- |
| No SSO button | Check the organization toggle, Secret keys, and restarts on every replica. |
| Invalid redirect | Match scheme, host, port, and `/api/oidc/callback`. The Lane public URL has no path. |
| Provider unavailable | Test DNS and trust from Lane. Check the advertised issuer, discovery, key endpoint, and absence of redirects. |
| Sign-in failed | Check the rejection stage in server logs. Verify S256, the current secret, clock sync, sole audience, verified email, subject, and secure cookies. Restart a flow after five minutes. |
| Missing group | Inspect claim type, exact case and path, ID-token mapper, and Lane grants. Test with a fresh sign-in. |

Avoid collecting raw codes, tokens, session cookies, or callback queries during diagnosis.

## Recover access

Keep local access until a fresh SSO administrator login and a recovery drill both succeed. If locked out, use a trusted operator terminal with the installed binary, current schema, and correct organization ID. The following example creates a **new**, audited recovery administrator with a one-hour sign-in window. Replace the unused address and organization ID. Supply a new 12–72 byte password through a protected file.

```bash
kubectl -n lane exec -i deployment/lane-all -- \
  /usr/local/bin/lane -recover-admin rescue@example.org -organization 1 \
  < /private/recovery-password
```

Open `https://lane.test:18444/?recover=1` in a new profile. The parameter reveals the password form. Edge policy still applies. Repair the policy, test an ordinary administrator, then remove the recovery membership using that administrator. Inspect `admin.recovery` in the audit log.

## What passed

A fresh Keycloak {{keycloak}} realm and a local Lane {{version}} Compose instance completed the HTTPS browser flow in Chrome. The lab used the origins above, a private test certificate, confidential client, signed ID token, S256 challenge, and dedicated group mapper. Sam signed in and mapped to Platform. Lane denied unverified email, missing group, and closed enrollment. A separate user entered review, signed in as a viewer after approval, then failed to sign in after suspension.

The fixture used realm import and Lane’s API for setup. The browser handled authentication. A separate kind test confirmed that the Secret patch preserved existing data and stored the client secret exactly. It used a test deployment at zero replicas. The console steps, production proxy, and emergency administrator procedure need validation in your environment.
