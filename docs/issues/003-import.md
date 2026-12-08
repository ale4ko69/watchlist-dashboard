# 003 · Import a member's watchlist

**Depends on:** 002 and its instrument catalog.

- Set file size and row count limits. Mount Express Router middleware before the import handler to check the member parameter and upload, parse CSV, and validate all rows using reusable validation functions. The handler or error path records the import result. Only validated data reaches the watchlist replacement service.
- Mount `multer` only on the upload route to accept one bounded multipart file. Limit the request to one part and reject extra files or text fields. Use `csv-parse` for CSV syntax and source line information. In the following middleware, use the existing `zod` schema validation for the row shape, then apply catalog lookup and duplicate checks before the handler.
- Add a member-scoped Express Router endpoint, an import service, and an atomic persistence operation. Build upload and result states on the member card. Keep user text as data throughout the flow.
- Emit Winston import events for accepted and rejected uploads with a request ID, outcome, and row counts. Test that event logs omit CSV contents and session identifiers.
- Add a **Download demo CSV** link in the sidebar. Provide a versioned, ready-to-upload replacement for Max that follows the normal CSV contract and changes LUMA from Anna-only to shared. Include clear instructions to choose Max before uploading the file.

## CSV contract

The coordinator selects the member in the UI. The importer accepts either a single `symbol` column or the downloadable five-column demo format `symbol,name,market,simulated_price_usd,simulated_target_usd`. The additional fields in the demo format are validated, but membership is determined by symbol and the existing catalog remains the source of instrument names, markets and prices; importing for one member does not rewrite other members' instrument metadata.

```csv
symbol
LUMA
ORBI
```

Trim surrounding whitespace and match symbols in uppercase. The normalized symbol identifies one instrument throughout the first-release catalog. The catalog supplies the market used by filters and must include instruments on at least two markets. Symbols that would identify multiple instruments need a distinct catalog symbol before they can be imported.

## Whole-file rejection

- Reject unreadable or malformed CSV, a missing or incorrect supported header, extra columns, invalid demo-format values, a file with no instrument rows, or a file that exceeds the configured limits.
- Reject a data row with an empty or unknown symbol, an ambiguous catalog match, or the wrong number of fields. Ignore blank lines. A CSV row with an explicitly empty field is an error.
- Reject repeated symbols within the same file after normalization. Report the duplicate row and the first occurrence. The same symbol in different members' lists is a valid overlap.
- Report each detected row error with its source line number and reason. Show a file-level reason for errors without a specific row.

A rejected file leaves the selected member's existing watchlist intact. A valid file replaces it in one operation. Other members' watchlists stay unchanged.

Save failed attempts with their errors. On success, save the replacement and record which instruments are present in the group after the replacement but were absent immediately before it. Refresh the member card and Overview after the successful commit. Failed attempts leave the last successful import and the New indicators unchanged.

**API checks.** Test a valid replacement, unknown member, malformed or oversized input, extra multipart files and text fields, bad header, header-only file, mixed valid/invalid rows, unknown symbol, and a duplicate after normalization. Assert row numbers and reasons where applicable, market attribution from the catalog, and that rejection preserves all existing memberships.

**UI checks.** Test member selection, sending the selected file, progress, success, row-level feedback, and recoverable request failure. Verify that retry uses the intended member and a successful import refreshes the member card and Overview without losing the selected Overview filters.

**Public fixture acceptance.** Download the sample from the sidebar in a fresh session, upload it for Max without editing it, and verify that LUMA changes from Anna-only to shared in Overview. Verify that a second fresh session still shows the original seed.
