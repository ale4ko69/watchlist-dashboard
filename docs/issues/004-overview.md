# 004 · Show the overview and reconcile lists

**Depends on:** 002 and agreed comparison rules. End-to-end acceptance also depends on 003.

- Add the overview router and reconciliation logic. Present unique instruments, member links, shared/new indicators, and upload times in New York time wherever shown.
- Implement the overview UI and extract components into `shared/components` where multiple features reuse them.
- Add three combinable Overview filters. **Market** filters by the instrument's catalog market, with at least two markets available. **Member** shows instruments followed by the selected member and keeps all followers visible in each row. **Overlap** offers All, Shared, and One member only. Shared means at least two distinct followers across all watchlists, regardless of the active filters.
- Mark New only for instruments introduced by the group's latest successful import. Apply filters before sorting by symbol and returning 15 rows per page plus the total matching count.

**API checks.** With Anna following NOVA and LUMA and Max following LUMA and ORBI, return three unique instruments, both members for LUMA, and Max for ORBI. Cover duplicate associations, missing quotes, and an empty dataset.

Verify that a failed import preserves the previous New indicators and that a later successful import by another member replaces them. With the 55-instrument fixture, verify 15, 15, 15, and 10 unfiltered rows without gaps or duplicates, and the correct total after filtering.

**UI checks.** Assert the count, member labels, indicators, New York time display, and empty/error states. Verify each filter separately, combined filters, and the unfiltered result after clearing them. With Max and Shared selected, expect LUMA with both Anna and Max still listed.

Verify navigation through all three pages and reset to page one when a filter changes.

**Browser acceptance.** Start from Anna's seeded list, select Max, upload LUMA and ORBI, and verify the overview and attribution. Exercise an invalid row and verify that its number and reason are visible.
