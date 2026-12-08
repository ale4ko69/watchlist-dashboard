# Implementation issues

Ordered backlog for Build. [Architecture](../architecture.md)

| Order | Issue | Depends on |
| --- | --- | --- |
| 1 | [Bootstrap the web and API workspaces](001-bootstrap.md) · [GitHub #1](https://github.com/ale4ko69/watchlist-dashboard/issues/1) | Agreed Plan |
| 2 | [Model members and watchlist membership](002-members.md) · [GitHub #2](https://github.com/ale4ko69/watchlist-dashboard/issues/2) | 001 |
| 3 | [Import a member's watchlist](003-import.md) · [GitHub #3](https://github.com/ale4ko69/watchlist-dashboard/issues/3) | 002 |
| 4 | [Show the overview and reconcile lists](004-overview.md) · [GitHub #4](https://github.com/ale4ko69/watchlist-dashboard/issues/4) | 002. Integrated flow also needs 003 |
| 5 | [Explain the project in About](007-about.md) · [GitHub #7](https://github.com/ale4ko69/watchlist-dashboard/issues/7) | 001 and the demo scenario |
| 6 | [Verify, review, and document the release](005-release-readiness.md) · [GitHub #5](https://github.com/ale4ko69/watchlist-dashboard/issues/5) | 001–004 and 007 |
| 7 | [Verify the published demo and PR checks](006-ship-automate.md) · [GitHub #6](https://github.com/ale4ko69/watchlist-dashboard/issues/6) | 005 |

Each issue states the deliverable, dependencies, and observable checks. Keep tests with each implementation issue. At completion, record commands and observed results in the issue or linked report, and record the agent, model, and evidence in the [Codex Evidence Pack](../codex-evidence-pack.md).
