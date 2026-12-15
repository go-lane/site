# Connect a Git repository

Start with outbound sync. Lane reads activity from the provider and associates branches, commits, and pull requests with issue keys.

## Choose a provider

An organization administrator opens **Settings → Repositories**. Confirm the public origin and integration key are set. Give the connection a descriptive name. For an internal server, configure the exact trusted base and its certificate chain first.

| Provider | First connection |
| --- | --- |
| GitHub or GitHub Enterprise Server | Create a private GitHub App, install it on selected repositories, return to Lane, and check the installation. Use the Enterprise web base without `/api/v3`. |
| GitLab | Choose a credential with `read_api` or register the public OAuth client using the callback that Lane displays. |
| Gitea or Forgejo | Enter the installation web base and use an account limited to the target repositories with `read:user`, `read:issue` and `read:repository`. |

For private providers, put the exact web bases in `LANE_GIT_TRUSTED_BASES` on the Work or combined servers, comma separated, with mount prefixes and no trailing slashes. Trust internal HTTPS roots and restrict outbound destinations. Work uses direct connections. Do not rely on an ambient proxy.

## Bind the audience

Choose **Find repositories**, the Work project, and the intended repositories. Restrict metadata to a Lane group whose members may see **all** selected repositories. Check access with a project reader outside the group. Project rights and group membership are both necessary, including for administrators.

Complete the connection and use **Sync all**. Check initial sync before relying on the issue timeline. Leave managed hooks off unless the provider can reach Lane and you have reviewed the additional permissions. A manual webhook-only deployment is a separate option for networks that disallow polling.

## Follow a change

Open `TEL-1` and expand **Development**. Use the suggested branch, include `TEL-1` in the commit and pull request title, and use a separate authorized Git identity to push the change. Refresh the connection. The issue should show the branch and pull request once synchronized. Inspect the provider’s actual diff and checks before approving.

The [sample workflow](~/#tour) used two private Gitea repositories on loopback. The test harness wrote the code and a check status with a separate account. Lane synchronized the result. [Lane approval](~/docs/reviews/) never merges the pull request.
