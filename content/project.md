# Create your first project

Give a team a shared queue for the next release. Use a test project until you have checked visibility with a second account.

## Choose the audience

As an administrator, choose **+** beside **Projects**. Name it Telemetry, use `TEL` for the key, and select **Private to administrators and selected groups**. Keys start with a letter and contain 2–12 letters or digits. Choose **Create**.

Under **Settings → Groups**, create a group for the delivery team. Grant it project access in **Access**. A group edit grant still needs a member who can edit. Verify with a team member and someone outside the group. Organization viewers can see open collections.

## Capture an issue

Open the project, clear any active filters, and press **C**. Enter “Deduplicate spans on reconnect” and describe how to test duplicate IDs and empty batches. Press **Ctrl/⌘ + Enter**. The first issue in this new project is `TEL-1`.

In **Project settings**, create a dated cycle. In **List**, select issues with **X**, press **P**, choose the cycle and points, then **Apply plan**. Open **Board** to move a card or use its status menu. Mark real dependencies with **Add blocker**. Open **Report** and select a status to check the underlying scope.

## Share the queue

Choose **Filter → Assignee → Ready to claim** and save the view. It shows unassigned Intake and Planned issues without open blockers. Read a linked decision and choose **Claim and start**. A successful claim records the assignee and moves the issue to In progress. If another worker claimed it first, refresh before choosing another issue.

[Write the decision](~/docs/documents/) or [connect an agent](~/docs/agents/) to this queue. For sensitive work, configure [required approval](~/docs/reviews/) before allowing delivery.
