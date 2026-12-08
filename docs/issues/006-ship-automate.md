# 006 · Verify the published demo and PR checks

**Depends on:** 005.

- Configure public demo hosting with versioned seed data and ephemeral per-session changes. Open the deployed version signed out, download the sidebar CSV, upload it for Max, and verify that LUMA becomes shared. Confirm in an independent signed-out browser session that the seed watchlists are still intact. Record the URL and observed results.
- Set up a pull request workflow for the locked install, build, and UI and API test suites. Include the browser suite once it runs reproducibly in CI.
- Verify that a passing PR run is reported as passing and a controlled failing run is reported as failing. Confirm the final main-branch run passes.

**Acceptance.** The Evidence Pack links to the signed-out demo result and CI runs with observed outcomes.
