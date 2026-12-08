# Understand

## Working problem statement

A small investment group in New York receives watchlists from different people. Comparing those lists by hand makes it hard to see which instruments are new, which overlap, and who follows each one.

The group coordinator is the primary user. In the first release, the coordinator uploads watchlists on behalf of all participants and compares them in the overview.

## First useful scenario

Anna already follows NOVA and LUMA. The coordinator opens Max's member card and imports a list containing LUMA and ORBI. The overview shows three unique instruments. It marks LUMA as shared by Anna and Max, and ORBI as new and followed by Max. If a row is rejected, the coordinator sees the row number and reason so they can correct it.

## Current direction

The proposed experience starts from a member card, where the visitor can see the member's profile, watchlist, and latest import result. The demo uses fictional members and instruments. Upload times are shown in New York time, and any simulated prices are labeled.

On a repeat import, a file with no row errors replaces that member's entire watchlist. If any row has an error, the existing watchlist remains intact and the coordinator sees the row number and reason for each error. Other members keep their existing lists.

## Open questions

- Would comments on an instrument help with reconciliation? Direct messages remain a possible extension.
