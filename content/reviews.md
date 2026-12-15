# Require human review

Choose who can approve an issue before it moves to Done. New projects have optional approval until an administrator enables the rule.

## Set the rule

Open **Project settings → Configure workflow → Done**. Enable **Require approval before Done**. Choose a policy and check that at least one editor qualifies.

| Policy | What it enforces |
| --- | --- |
| Independent human review | Every issue requires an independent editor. Contributors and sponsors of contributing agents cannot decide. |
| Human review, including sponsors | Every issue needs a decision. A sponsor may review an automated submission. Manual work still needs an independent editor. |
| Human review of automated work only | A decision is required for machine-created or machine-edited issues. Sponsor review is allowed for automated submissions. |

API or MCP field changes identify automated work. A comment, assignment to an agent, or text pasted into a browser does not establish automation. For a narrower reviewer pool, enable **Limit decisions to designated reviewers**. Designation alone grants no project access.

## Check the evidence

1. Finish required fields, attach the change reference, and record the tests run, result, and remaining risks. Move the issue to **In review**.
2. Choose **Request review**, pick an eligible editor, and explain what needs checking. A named reviewer has exclusive decision rights while eligible.
3. The reviewer opens **Reviews → Ready for me**. Check the decision, issue version, actor, linked pull request, actual diff and results. Choose **Approve**, **Request changes**, or **Reject**. Explain a return or rejection.
4. Confirm the actor and version in activity. After a field change, request a new review. For independent review, use a comment for feedback so the reviewer does not become the latest editor.

## Close the loop

Approval covers one Lane issue version and workflow revision. It leaves the issue in review. Provider approvals and merge permissions are separate. After the provider merge, confirm the linked change and move the approved version to **Done** without changing other fields. In the open issue, choose **Done** beside the status. If it is disabled, check the status menu for the reason. Lane checks reviewer eligibility again.

In the [sample workspace](~/#tour), Astra submits TEAM-1 through MCP. The project allows sponsor review. Robin Lee approves version 3 while the pull request is still open. The later merge leaves the issue in review until a separate completion action.
