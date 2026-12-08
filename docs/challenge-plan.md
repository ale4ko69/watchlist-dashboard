# Watchlist Dashboard | Build with Codex Challenge Plan

**Current stage** — Design

**Workshop date** — December 8, 2026

**Expected submission deadline** — January 8, 2027, based on the one-month submission window.

Watchlist Dashboard is a new solo project intended for public viewing. [Challenge rules](https://www.geeksforgeeks.org/build-with-codex-access-code#challenge) · [Submission form](https://docs.google.com/forms/d/e/1FAIpQLScmhNGybHj5MBDIqfYy_u_bZWBR7xec9_VbiInaSVbRYESVjg/viewform)

## Problem and demo

A small investment group in New York receives watchlists from multiple members. Comparing them by hand makes it hard to see which instruments are new, where the lists overlap, and who follows each instrument. [Discovery brief](understand.md)

Anna already follows NOVA and LUMA. From Max's member card, the visitor imports LUMA and ORBI. The overview shows three unique instruments, marks LUMA as shared and ORBI as new, and links both imported entries to Max. If a row is rejected, the visitor sees its row number and the reason. Demo members and instruments are fictional. Any simulated prices are labeled, and upload times use `America/New_York`.

The first release has three screens. Overview filters by market, member, and overlap. In Members, the coordinator opens a member card to upload a CSV with one `symbol` column and see the result. A valid re-import replaces the selected member's entire watchlist. If any row is invalid, the existing list stays intact and the result shows row numbers and reasons. About explains the project's purpose and what to look for in the demo. Comments on instruments, direct messages, and market-data integrations are possible extensions.

## Challenge stages and design

See the [draft architecture](architecture.md) and [ordered implementation issues](issues/README.md) for Plan.

Keep the [Codex Evidence Pack](codex-evidence-pack.md) current as work is completed. Record the agent, model, reasoning effort and rationale when known, Codex capabilities used, what was verified, and links to the results. Record the outcome of each stage before moving on.

| Stage | Work | Outcome and evidence |
| --- | --- | --- |
| 1. Understand | Review lessons from the earlier dashboard. Confirm the target user, manual workflow, who updates the list, and what would show the demo solves the problem. | Agreed discovery brief, decisions, and open questions. Include a Codex session screenshot showing Windows, PowerShell, Node.js, npm, Git, and Python checks. |
| 2. Plan | Agree on first-release scope, sidebar and card structure, import behavior and errors, React-to-Node.js data flow, file format, and acceptance criteria. | Implementation plan, data flow diagram, and acceptance scenarios. Update the project structure in `AGENTS.md` as it takes shape. |
| Design | Prepare mockups for each affected screen, responsive behavior, and component-library choices. Discuss the designs with the user and obtain agreement before UI implementation. | Links to mockups, recorded decisions, agreed library, and visual acceptance criteria. |
| 3. Build | Create the React interface and Express API on Node.js. Implement the flow from choosing a member and uploading a file to comparing watchlists. Add synthetic demo data. | Working local flow, commit links, a screenshot, and verified build and startup commands. |
| 4. Test | Check valid imports, overlapping instruments, member attribution, rejected rows, and repeat imports under the agreed rule. Run the main flow in a browser. | Automated tests and a verification report with expected and observed results. |
| 5. Review | Ask Codex to independently review reconciliation, input handling, and member attribution. Address findings and rerun affected checks. | Review link, findings, fixes, and follow-up verification. |
| 6. Document | Write a README with setup, build, startup, and test instructions. Explain how to open the demo, import the sample, and verify the result. Check the documented commands against the repository. | README, `AGENTS.md`, sample import file, and demo walkthrough. |
| 7. Ship | Publish the repository and demo. Plan to use one Render Free Web Service to serve React and the Node.js API over HTTPS. Open the public link while signed out and verify the import scenario. | Public repository link, demo URL or runnable release, and verification result. |
| 8. Automate | Run dependency installation, the React build, and tests in GitHub Actions whenever a pull request changes. Verify a passing run and a run with an intentional failure in a separate change. Confirm the main branch passes before submitting. | Workflow link, both run links, and a description of the automated checks. |

The public demo is available without sign-in. Imports are isolated per browser session and may reset on service restart. The initial demo data and downloadable CSV ship with the application. [Demo architecture](architecture.md#public-demo-and-session-storage)

## Submission

- A public GitHub repository with source code, commit history, `AGENTS.md`, and tests.
- A public Codex Evidence Pack with links to artifacts from all eight stages.
- A working HTTPS demo or a runnable release with setup instructions.

The form also asks for the participant's name, Codex account email, workshop date, and project title. Judging covers lifecycle coverage and depth (30), use of Codex capabilities (25), model and reasoning-effort choices (20), the working result and engineering quality (15), and the value and originality of the problem (10). [Judging criteria](https://www.geeksforgeeks.org/build-with-codex-access-code#challenge) · [Submission form](https://docs.google.com/forms/d/e/1FAIpQLScmhNGybHj5MBDIqfYy_u_bZWBR7xec9_VbiInaSVbRYESVjg/viewform)
