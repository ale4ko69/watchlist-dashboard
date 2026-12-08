# 001 · Bootstrap the web and API workspaces

**Deliverable.** A clean checkout can install, start, build, and test the web and API.

- Select and record a supported Node.js/npm combination. Create npm workspaces for `apps/web` and `apps/api` and commit the lockfile.
- Install `react`, `react-dom`, and `react-router` for the web workspace. Use webpack and Babel for development and production builds.
- Install `express` and `winston` for the API workspace. Use native `fetch` and `FormData` in the browser and the local webpack API proxy so both environments can use same-origin requests.
- Use Jest, jsdom, and Testing Library for UI tests, Node's test runner and Supertest for HTTP integration tests, and Playwright for the browser flow.
- The feature package decisions are `zod` for request schemas in [002](002-members.md), and `multer` plus `csv-parse` for bounded CSV uploads in [003](003-import.md). Install them in their owning issues. Check compatible maintained versions when installing each package, review known dependency vulnerabilities, and commit the updated npm lockfile.
- Add root `dev`, `build`, `test`, and `test:e2e` scripts. Configure local API proxying, API port, and documented environment variables. Use `npm install` to establish the lockfile and `npm ci` to reproduce it.
- Split Express application composition from server startup. Mount an initial health route through Express Router. Record actual setup and test commands in project docs once verified.
- Add Winston and request logging middleware. Include a request ID, method, route, status, and duration. Keep request bodies, cookies, session identifiers, and member text out of logs. Test that a request produces a structured record without exposing those fields.

**Acceptance.** From a clean checkout, `npm ci` succeeds, the web shell renders, the API health endpoint returns 200, and the production build succeeds. UI shell and API health tests run from the root; the E2E runner can open the local app. Record the actual commands and results.
