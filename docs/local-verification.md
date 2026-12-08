# Local verification

Verified on 2026-12-08 with Node.js 24 and npm 11 on Windows.

| Check | Result |
| --- | --- |
| `npm ci` from a clean clone of the merged 001–004 and 007 work | Passed |
| `npm test` | Passed: 9 UI tests and 9 API tests, including CSV rejection, member attribution, filters, session isolation, and pagination |
| `npm run build` | Passed with webpack's 265 KiB bundle-size warning |
| `npm run test:e2e` | Passed: 3 browser tests, including the downloaded CSV, replacement, and shared LUMA |
| Development server at localhost:5173 | Overview and CSV upload passed in a local browser session |
| Independent review | Found BOM line offsets, stale file selection, and quadratic scanning. Fixes and regression tests were applied and rechecked |

The clean clone check covered the merged feature branches before the review fixes. The updated workspace passed the UI/API tests, production build and browser suite after the fixes. The public demo has not been checked.

The user accepted the 18 moderate development-dependency audit findings for now. The production-only audit reported zero vulnerabilities. Windows Code Integrity blocked Vite's native bindings, so webpack is used temporarily and [issue 8](https://github.com/ale4ko69/watchlist-dashboard/issues/8) tracks revisiting Vite after project completion.
