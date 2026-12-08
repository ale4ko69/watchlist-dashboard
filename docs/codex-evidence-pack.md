# Codex Evidence Pack

## Stage status

| Stage | Status | Outcome and evidence |
| --- | --- | --- |
| Understand | Complete · 2026-12-08 | Confirmed the coordinator as the primary user, manual comparison as the current workaround, and the Anna/Max demo scenario. A valid repeat import replaces the selected member's list. Any row error leaves it intact and shows the row number and reason. The challenge submission screenshot for environment checks remains unlinked. [Discovery brief](understand.md) |
| Plan | Complete · 2026-12-08 | Agreed on the screens, data model, CSV contract, session-isolated public demo, downloadable sample, and acceptance checks. [Architecture](architecture.md) · [Implementation issues](issues/README.md) |
| Build | Ready | Start with the web and API workspaces. [Bootstrap issue](issues/001-bootstrap.md) |
| Test | Pending | Observed local results for the main flow and relevant edge cases. |
| Review | Pending | Findings, fixes, and follow-up verification. |
| Document | Pending | Verified setup instructions and demo walkthrough. |
| Ship | Pending | Public link and signed-out demo result. |
| Automate | Pending | Pull request workflow and passing and failing run evidence. |

## Work log

Add one row per milestone or deliverable. Group related decisions, edits, and checks and list the agents and actual models that contributed. Record the reasoning effort and, if deliberately selected, the reason for the choice. Use **Unknown** for missing metadata. Link to issues, PRs, screenshots, or check reports for details. Record the stage outcome above when it closes.

| Date | Stage | Task | Agent | Model | Reasoning effort | Codex capability | Outcome and evidence |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-12-08 | Understand | Verify project context and agent discovery | Main session | `gpt-6.2-sol` | Unknown | Shell, project instructions, agent delegation | Confirmed the working directory and Git root, project instructions in the session, and launch of four roles. [Project rules](../AGENTS.md) |
| 2026-12-08 | Understand | Read the brief and identify the next scope decision | `discovery` | `gpt-6.2-sol` | Unknown | Read-only subagent, shell | Confirmed role launch and identified the usual uploader as the priority question. [Discovery brief](understand.md) |
| 2026-12-08 | Understand | Verify role launch | `planner` | `gpt-6.2-sol` | Unknown | Read-only subagent | Received the task and role instructions. Release planning remains pending. |
| 2026-12-08 | Understand | Verify role launch | `reviewer` | `gpt-6.2-sol` | Unknown | Read-only subagent | Received the task and role instructions. Application code review remains pending. |
| 2026-12-08 | Understand | Verify role launch | `validator` | `gpt-6.2-sol` | Unknown | Read-only subagent | Received the task and role instructions. Application validation remains pending. |
| 2026-12-08 | Understand | Expand role instructions and add the Build agent | Main session | `gpt-6.2-sol` | Unknown | Repository search, file edits, Python TOML parsing | Verified the syntax of all five [agent profiles](../.codex/agents/). Runtime launch of the revised profiles remains unverified. |
| 2026-12-08 | Understand | Start the evidence log | Main session | `gpt-6.2-sol` | Unknown | Codex chat metadata, local run metadata, file edits | Backfilled the main session and four subagent models from their run records and added the ongoing logging instructions. [Project rules](../AGENTS.md) |
| 2026-12-08 | Understand | Refine the discovery brief from the challenge plan | Main session | `gpt-6.2-sol` | Unknown | Repository reads and file edits | Clarified the intended user, the visible demo result, and rejected-row feedback. The usual uploader still needs confirmation. [Discovery brief](understand.md) |
| 2026-12-08 | Understand | Confirm first-release import rules | Main session | `gpt-6.2-sol` | Unknown | Repository reads and file edits | The user confirmed that the coordinator uploads for all participants. A valid repeat import replaces the selected member's entire watchlist. If any row is invalid, the existing watchlist remains intact and each error is reported with its row number and reason. [Discovery brief](understand.md) |
| 2026-12-08 | Understand | Close discovery and hand off to Plan | Main session | `gpt-6.2-sol` | Unknown | Repository review and documentation edits | Checked the primary user, manual workaround, and first useful scenario against the stage criteria. Recorded the outcome and updated the active stage. [Discovery brief](understand.md) · [Challenge plan](challenge-plan.md) |

Historical model IDs were verified from each run's local Codex metadata. Those records did not include a reasoning effort value.

## Plan preparation

| Date | Stage | Task | Agent | Model | Reasoning effort | Codex capability | Outcome and evidence |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 2026-12-08 | Understand | Draft the architecture and implementation sequence for Plan | Main session | `gpt-6.2-sol` | Unknown | Repository reads, file edits, link validation | Wrote the [architecture](architecture.md) and six ordered [implementation issues](issues/README.md). Validated their local links. Product decisions remain open and Plan has not started. |
| 2026-12-08 | Understand | Add per-task subagent model selection | Main session | `gpt-6.2-sol` | Unknown | Codex documentation, repository inspection, file edits | Added [model selection rules](../AGENTS.md#model-selection-per-task). Checked that all five profiles leave model settings available for selection at launch. No new model run was requested for this change. |
| 2026-12-08 | Understand | Identify the first open question in the brief | `discovery` | `gpt-6-luna` | Medium | Read-only subagent | Chose Luna for a narrow lookup. The subagent correctly identified the uploader question and cited line 18. The main session verified it was on line 19 in that version of the brief. The local subagent run log confirmed the requested model and recorded effort. |
| 2026-12-08 | Plan | Define the first-release CSV contract | Main session | `gpt-6.2-sol` | Unknown | Repository review and documentation edits | Confirmed one CSV column, `symbol`, and at least two markets for filtering. Documented symbol normalization, catalog-based market lookup, and whole-file rejection cases. [Import issue](issues/003-import.md#csv-contract) |
| 2026-12-08 | Plan | Confirm first-release screens and filters | Main session | `gpt-6.2-sol` | Unknown | Repository review and documentation edits | Confirmed Overview and Members, with market, member, and overlap filters in Overview. Added UI acceptance checks. [Members issue](issues/002-members.md) · [Overview issue](issues/004-overview.md) |
| 2026-12-08 | Plan | Confirm the data model, demo pagination, and About | Main session | `gpt-6.2-sol` | Unknown | Repository review and documentation edits | Recorded the import flow, group-wide latest-success rule for New, 55 demo instruments, and 20 rows per page. Added About and verification criteria. [Architecture](architecture.md#data-model-and-display) · [About issue](issues/007-about.md) |
| 2026-12-08 | Plan | Finalize public demo scope and close Plan | Main session | `gpt-6.2-sol` | Unknown | Repository review, documentation edits, link validation | Confirmed signed-out access, ephemeral session-isolated imports, permanent seed fixtures, and a sidebar CSV download. Added acceptance checks for both the sample upload and session isolation. [Demo architecture](architecture.md#public-demo-and-session-storage) · [Import issue](issues/003-import.md) · [Ship issue](issues/006-ship-automate.md) |
| 2026-12-08 | Build | Establish GitHub delivery for the project initialization | Main session and `reviewer` | `gpt-6.2-sol` | Main session unknown; reviewer medium | Git, GitHub CLI, pre-commit review, documentation edits | Created the public repository and seven GitHub Issues. Recorded single-issue delivery, pre-commit code and security review, Express validation middleware, Winston logging, and the React, API, and test dependency plan. Addressed review findings on the initial-commit workflow, validation flow, session retention, and issue sequencing. [GitHub issues](issues/README.md) · [Project rules](../AGENTS.md) |
| 2026-12-08 | Build | Bootstrap React and Express | Main session | `gpt-6.1-terra` | Unknown | Code editing, npm, UI and API tests, Playwright | Webpack build, UI and API tests, and production browser smoke test passed locally. User accepted 18 moderate npm audit findings in development/test dependencies for now; production audit reported zero. Vite native bindings were blocked by Windows Code Integrity. [Bootstrap](issues/001-bootstrap.md) |
| 2026-12-08 | Build | Implement member lists and session isolation | Main session and `reviewer` | Main session `gpt-6.1-terra`; reviewer unknown | Unknown | Coding, UI and API tests, code and security review | Added fictional seed data, member pagination, isolated bounded sessions, and validation. Addressed review findings on selection clearing, proxy cookies, and verification. [Members issue](issues/002-members.md) |
| 2026-12-08 | Build | Implement member CSV import | Main session and `reviewer` | Unknown | Unknown | Coding, UI and API tests, Playwright, code and security review | Tested atomic replacement and rejection locally, downloaded demo CSV in production browser smoke test, and verified upload against the running development server. [Import issue](issues/003-import.md) |
| 2026-12-08 | Build | Implement overview and reconciliation | Main session and `reviewer` | Unknown | Unknown | Coding, UI and API tests, Playwright, code and security review | Implemented combined filters, global overlap and New indicators, pagination, and tested the downloaded sample becoming shared. [Overview issue](issues/004-overview.md) |
| 2026-12-08 | Build | Add the About screen | Main session and `reviewer` | Unknown | Unknown | Coding, UI tests and code review | Added the project purpose and demo walkthrough with navigation links. [About issue](issues/007-about.md) |
