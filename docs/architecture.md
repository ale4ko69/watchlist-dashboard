# First-release architecture

Agreed scope for Build. See the [discovery brief](understand.md) and [implementation issues](issues/README.md).

## Project layout

```text
package.json                     # npm workspaces and root commands
package-lock.json
apps/
  web/
    src/
      app/                       # React entry and navigation
      features/
        members/
        imports/
        overview/
        about/
      shared/
        components/              # UI reused across features
        api/                     # HTTP client and error handling
  api/
    src/
      app.js                     # Express composition, without listen()
      server.js                  # process entry, port and shutdown
      routes/                    # Express Router modules by resource
      services/                  # import and comparison rules
      repositories/              # persistence and transaction boundaries
      validation/                # request and file validation
      middleware/                # Express request validation and API errors
tests/
  e2e/
  fixtures/                      # invented members and instruments
docs/
  issues/
```

Keep feature-specific React components and tests near their feature. Move a component to `shared/components` once it serves multiple features. Server integration tests create the Express app directly so they can exercise the actual routers with an isolated store.

## First data flow

The first release has three screens. Overview compares watchlists with market, member, and overlap filters. Members contains the member list and card, including CSV upload and import results. About explains the project's purpose and what to look for in the demo.

1. The coordinator selects a member in Members and uploads a CSV. Express middleware validates the request, parses and validates all rows, and resolves symbols against the catalog before invoking the handler.
2. For a rejected upload with a resolved member and session, record the failed attempt through the import service and leave memberships unchanged. A failed attempt preserves Overview data and its New indicators.
3. On success, compare the group-wide instrument set immediately before and after replacing the selected member's list. Commit the replacement and the successful import with its newly introduced instruments in one transaction.
4. Refresh the selected member card and refetch Overview using its active filters. If the current page no longer exists, show the last available page, or the empty state if there are no matches.

| Resource | Proposed route | Responsibility |
| --- | --- | --- |
| Members | `GET /api/members`, `GET /api/members/:memberId` | Member list, profile, paginated watchlist, latest import result |
| Imports | `POST /api/members/:memberId/imports` | Upload results, including rejected rows with number and reason |
| Overview | `GET /api/overview` | Filtered and paginated unique instruments, member links, and comparison indicators |

## Data model and display

| Store | Minimum fields |
| --- | --- |
| Member | ID, display name |
| Instrument | ID, unique normalized symbol, market code |
| Watchlist membership | Member ID and instrument ID, unique as a pair |
| Import attempt | ID, member ID, UTC timestamp, outcome, errors with row numbers when applicable, and IDs of newly introduced instruments on success |

Compute followers and overlap from current memberships across the group. A row is shared if at least two distinct members follow it. Mark a row New only if its instrument was introduced by the latest successful import across the group. A successful import that introduces no instruments clears prior New indicators. Membership remains independent of quote availability. Render import times in `America/New_York`.

Keep API tests in `apps/api/src/__tests__`, with imports pointing to the corresponding modules. Organize production modules and tests by responsibility.

For Overview and member watchlists, sort by normalized symbol and paginate on the server at 15 rows per page. Apply filters before counting and slicing results. Return the total matching rows and reset Overview to page one when filters change.

Seed 55 fictional instruments across two markets. Anna and Max each follow 42 instruments, with 29 shared. Overview shows pages of 15, 15, 15, and 10 rows. Each of their watchlists shows 15, 15, and 12. Keep the short NOVA/LUMA/ORBI scenario as an isolated acceptance fixture. Label any simulated prices.

Define stable error codes and an error shape before connecting the client. Use Express Router middleware to validate parameters, query data, request bodies, and uploads as applicable before handlers run. Import middleware enforces upload limits, parses the CSV, and calls reusable row validation before passing validated data to the handler. Keep import recording and membership changes in the service and repository layers.

Use Winston for structured API logs. Request middleware assigns a request ID. Log the HTTP method, route pattern, status, duration, and safe error code when applicable. Import events include the request ID, outcome, and row counts. Keep raw CSV, request bodies, cookies, session identifiers, and member text out of logs.

## Public demo and session storage

Visitors can open all screens and upload a watchlist without signing in. The server serves the same read-only seed data to each new browser session. Scope imported memberships and import attempts, including New indicators, to an opaque server-issued session cookie. Use an in-memory repository with a configurable idle expiry and cap on active sessions. Retain only the latest attempt and latest success per member per session so repeated uploads cannot accumulate unbounded history. After a server restart, visitors can continue from the original seed data. Serve the seed and catalog from versioned fixtures and keep response caching from mixing session data. Profile editing is deferred.

The sidebar has a **Download demo CSV** link alongside the three screens. The file uses the normal [CSV contract](issues/003-import.md#csv-contract) and is prepared for Max. It keeps the replacement watchlist at 42 rows by swapping one previously shared instrument for LUMA, which initially belongs only to Anna in the public seed. After uploading it to Max, visitors can find LUMA in Overview and see it marked Shared with Anna and Max listed. The separate small acceptance fixture still checks the New indicator.

## Quality bar

Each feature issue owns positive and failure cases on the UI and API layers it changes. A browser test verifies the integrated demo from member selection through import results and overview. Each issue lists its commands and records observed results. Local, pull request, and signed-out public demo results are recorded separately.
