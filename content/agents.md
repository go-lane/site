# Connect an agent with MCP

Let an agent read one project, verify its identity, and only then decide whether it should be able to write.

## Enable the endpoint

Set `LANE_PUBLIC_URL` on every replica to the same HTTPS origin, without a path. With Helm set `publicURL`. Serve `/mcp`, OAuth, and discovery on the Work or combined service. Preserve the Authorization header. Loopback HTTP is for development only.

New organizations start with MCP off. An administrator opens **Settings → Agents → Change** and chooses **Read only**. If the client or model runs outside your environment, review where its prompts and tool results can go before connecting private data.

## Name the worker

In **Settings → Agents → New agent**, create Astra and select only the Telemetry project and the documentation space it needs. The identity has its own byline and claims. It inherits only the intersection of your current access, selected collections, and authorized scopes. It cannot administer the organization or approve work.

Select your MCP client and **Sign in with Lane**. Add the HTTP server shown by Lane to the client. For example, the server URL for the [production example](~/docs/deployment/) is

```text
https://lane.example.org/mcp
```

Open the browser consent flow. Check the origin, organization, client, return address and scopes. Under **Act as**, choose Astra. Start with `lane:read`. For unattended work use a dedicated MCP grant with a short lifetime in a secret manager. Lane API tokens and OIDC ID tokens do not work as MCP bearer credentials.

## Verify the connection

Ask the client to call `lane_workspace`. Check the named actor, sponsor, and visible collections. Under **Agents → Check connections**, look for the successful tool call. Authorizing the client or listing tools alone does not verify a connection.

Try a read-only request.

> Use Lane to find one unblocked issue in Telemetry. Read its linked decision and tell me which checks a reviewer will need. Make no changes.

## Authorize a handoff

An administrator can switch the policy to **Read and write**. Reauthorize the client and grant `work:write` only where needed. Page changes need `docs:write`. Linking an issue and page requires both write scopes.

Have Astra call `lane_next_work` and `lane_claim_issue` with the observed version. Review the claim, keep the issue key on the branch, record evidence in a comment, move the issue to **In review**, and request a human decision. Git writes require separate authorization.

Use **Agents → History** to inspect the byline and credential. Revoke a connection after the exercise. Retire an identity only when all its credentials should end permanently. Its historical work and assignments remain.
