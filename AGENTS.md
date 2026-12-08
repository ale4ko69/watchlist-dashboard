# Watchlist Dashboard

A React and Node.js application for a small New York investment group. Members bring their own watchlists. The dashboard shows which instruments are new, which overlap, and who follows each one.

## Current stage

Build. Implement the [first-release architecture](docs/architecture.md) in the order set by the [implementation issues](docs/issues/README.md). Start with the web and API workspace setup.

## Challenge stages

See [the challenge plan](docs/challenge-plan.md) for the full roadmap and submission requirements.

Work in this order. Update the [Codex Evidence Pack](docs/codex-evidence-pack.md) when a milestone or deliverable is ready to record. Group related decisions, edits, and checks in one entry. Record the contributing agents or main session, actual models and reasoning effort, Codex capabilities used, outcome, and evidence links. If the model or effort cannot be verified, record it as unknown. Keep detailed commands and run results in the linked issues or reports. Summarize the stage outcome and link its evidence when the stage closes.

| Stage | Outcome |
| --- | --- |
| Understand | Confirm the user, problem, and demo scenario. |
| Plan | Agree on first-release scope, screens, data flow, and acceptance criteria. |
| Build | Implement the agreed end-to-end scenario. |
| Test | Run local checks for the main flow and relevant edge cases. |
| Review | Review the changes against the criteria and verify fixes. |
| Document | Write setup instructions and complete the demo walkthrough. |
| Ship | Open the public demo from a signed-out browser and record the result. |
| Automate | Run build and tests from a pull request and verify the workflow reports failures. |

Application implementation begins at Build. Use Node.js 24 and npm 11. Run `npm ci` to install dependencies, `npm run dev` to start both workspaces, `npm run build` for the production UI, and `npm test` for the API and UI suites. See [README](README.md) for browser setup and production startup.

## GitHub delivery

Track work in GitHub Issues and follow the dependency order in the [issue index](docs/issues/README.md). Handle one implementation issue and one active implementation branch at a time.

Initialize an empty repository with one reviewed baseline commit pushed to `main`. Start the issue branch workflow after the remote base exists.

1. Switch to `main`, run `git pull --ff-only`, and verify the working tree is clean.
2. Create the issue branch, such as `codex/001-bootstrap` or `codex/002-members`. Keep changes scoped to that issue.
3. Before every commit, including the initial commit, run the relevant checks and review the exact staged changes for code quality and security. Resolve actionable findings and repeat affected checks before committing. Then push the branch and open a pull request into `main` with a closing reference to its GitHub issue.
4. Merge after review and verification. Switch back to `main`, run `git pull --ff-only`, and verify the merged changes are present before creating the next issue branch.

The main session owns pull requests, merges, and handoffs. Resolve blockers in the current issue before moving to the next one.

For a multi-step issue, the main session creates a goal before starting and works until the issue's acceptance checks, review, PR, merge, and local main synchronization are complete. Mark the goal complete only after those steps. Then create a new goal for the next issue and continue autonomously. An explicitly requested goal spanning a sequence remains active through that sequence; do not replace it with overlapping goals.

## Project rules

- Use invented people, instruments, and prices in public examples. Label simulated market data.
- Preserve the link between a member and every imported instrument. Membership in a watchlist is independent of quote availability.
- Show upload times in America/New_York.
- Treat file contents and member text as untrusted input. Report rejected import rows with a reason.
- Validate server inputs through Express route middleware before handlers run. Keep row parsing and validation reusable, and keep persistence in the service and repository layers.
- Record which scenarios were actually verified and where. A local pass and a public-demo pass are separate results.

## Project agents

Use a role when its output helps the current stage. The main session records decisions and owns changes to stage status.

- `discovery` gathers evidence and identifies open product questions.
- `planner` turns confirmed scope into an ordered implementation and verification plan.
- `developer` implements assigned changes during Build and reports local verification.
- `reviewer` examines changes against the agreed criteria.
- `validator` runs the requested checks and reports observed results.

### Model selection per task

When delegating, choose the model at launch based on the task's complexity and risk. Leave `model` and `model_reasoning_effort` unset in the role TOML files so the same role can run with different settings.

| Task | Model and reasoning |
| --- | --- |
| Narrow read-only scans, link checks, or running a known check and reporting its result | `gpt-6-luna` with the available default effort |
| A scoped React or Express change, test design, planning, or ordinary code review | `gpt-6.2-sol`, generally medium effort |
| A difficult architecture decision, an ambiguous bug spanning layers, or review of high-impact data changes | Start with `gpt-6.2-sol` at high effort. Use `gpt-6.2-astra` when the task warrants deeper reasoning |

If the chosen model is unavailable or its result leaves material uncertainty, switch to an available model suited to the task. In the Evidence Pack, record the actual model and effort for each run and a short reason for the choice or retry.
