# Instrument details dialog

**Status:** Implemented and locally verified; delivery in progress. The user accepted the design on 2026-12-08; see [design notes](../design-notes.md).

Approved reference: [desktop and mobile details concept](../design/instrument-details-concept.png). Its ellipsis action and 20-row pagination are illustrative only; use an identifiable details action and 15 rows per page.

## Outcome

Add a “View details” action at the end of each instrument row on Dashboard and Members. It opens an attractive, accessible dialog for the selected instrument. Show its symbol, name, market, current and target prices, and a short description in addition to any relevant membership information already available on the screen. Add fictional placeholder descriptions to the demo instrument data; lorem ipsum is acceptable. Decide and document fallback behavior when an instrument has no description. Keep the CSV contract unchanged unless a separate change is agreed.

## Design and implementation

- Prepare desktop and mobile dialog designs, including long descriptions, and present them to the user for approval before implementing the new interface.
- Use [HeroUI Modal](https://heroui.com/en/docs/react/components/modal) and its [Figma kit frame](https://www.figma.com/design/dTfYDIXvAUIXMeBMDWq7jh/HeroUI-Figma-Kit-V3--Community-?node-id=14427-4562), plus appropriate HeroUI buttons and typography. The user also supplied the kit's [Overlays section](https://www.figma.com/design/dTfYDIXvAUIXMeBMDWq7jh/HeroUI-Figma-Kit-V3--Community-?node-id=17293-45641), including the [Modal example](https://www.figma.com/design/dTfYDIXvAUIXMeBMDWq7jh/HeroUI-Figma-Kit-V3--Community-?node-id=17293-49605). Use these as design references. Add component variants and states to the designer handoff.
- Share the dialog between screens. Keep row and dialog content connected to the selected instrument and its current session data.
- Provide an accessible name for every row action, a labelled dialog, keyboard operation, close controls, focus management, and responsive scrolling for long content.

## Acceptance checks

- Opening details from different rows and both tables shows the correct instrument and description; closing and reopening does not retain another row's content.
- Missing and long descriptions render safely; untrusted text is displayed as text, not HTML.
- Keyboard users can open and close the dialog, focus stays in it while open, and returns to the initiating action when closed.
- Check desktop and mobile rendering against the approved mockup, including scrolling and the close action.
- Add UI tests for the interactions and API tests if the data contract changes. Run the relevant checks, review code and security before committing, and follow the single-issue GitHub workflow.

## Local verification

`npm test` passed 15 UI and 11 API tests. Browser QA checked both tables, changing rows, keyboard navigation and focus return, and long content at mobile widths, short landscape and enlarged text. An initial focus-return and short-screen layout defect were fixed and independently retested. The CSV format remains unchanged; absent descriptions show “No description available”.
