# 002 · Model members and watchlist membership

**Depends on:** 001.

- Implement the [data model](../architecture.md#data-model-and-display) with isolated test data. Seed 55 fictional instruments across two markets, with 42 memberships each for Anna and Max and 29 shared. Keep a separate small import acceptance fixture.
- Serve versioned seed data for fresh browser sessions and store session changes in memory. Scope memberships and import attempts to the server-issued session cookie. Test that two sessions cannot see each other's changes and that a fresh process serves the original seed data.
- Configure idle expiry and a cap on active sessions. Retain the latest attempt and latest successful import per member. Test expiry and capacity with a small configured limit, and verify that trimming old attempts preserves the latest successful import and its New indicators.
- Add Express Router handlers for member list and member detail. In **Members**, the coordinator selects a member to open their card with profile, watchlist, CSV upload, and import results. The import feature is delivered in [003](003-import.md).
- Add `zod` schemas for member parameters and pagination query values, and run them through reusable Express middleware before the route handlers. Test invalid parameters and query values through the API.

**API checks.** Lists and details return the correct membership; an unknown member returns a consistent 404; an instrument remains in the watchlist without a quote. Return the total and stable symbol order for the 15, 15, and 12 row pages of a seeded watchlist.

**UI checks.** Selecting a member shows that member's data. Cover loading, empty watchlist, missing quote, an API error, and movement across the three watchlist pages. Import integration and About navigation are verified in their owning issues.
