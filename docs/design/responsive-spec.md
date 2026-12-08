# Responsive design specification

Accepted design proposal, subject to the user's subsequent desktop push-navigation clarification in [design notes](../design-notes.md#agreement). The desktop references are [Dashboard](dashboard-desktop-v2.png), [Members](members-desktop-v2.png), and [About](about-desktop-v2.png). The hamburger, collapsed shell and details dialog behavior are specified below. See the [component handoff](component-handoff.md).

## Shell and navigation

| Width | Layout |
| --- | --- |
| Desktop, 1024 CSS px and wider | Top bar contains the hamburger and Watchlist brand. Closed Drawer gives the content its full width, with 32–48 px horizontal gutters. Open Drawer occupies a 280 px panel on the left and pushes the main content to the right, matching the approved desktop mockup and the navigation order and active style. |
| Tablet, 768–1023 px | Keep the same top bar and use the available width for the navigation and content; avoid overlay on desktop. Main content uses 24 px gutters. Keep the full text on each navigation item. |
| Mobile, below 768 px | Keep hamburger and brand visible. Drawer uses up to 280 px or the viewport width minus 48 px, whichever is smaller. Main content uses 16 px gutters. At narrow widths or short landscape heights, scroll navigation within the Drawer and keep its close control visible. |

The hamburger opens a left HeroUI Drawer labelled “Watchlist navigation”. The same square toggle remains in the same position: it shows a hamburger when closed and an X when open. Activating the X closes the Drawer and animates the icon back to a hamburger; opening animates it to X. Keep a visible focus indicator and expose the current state and action to assistive technology. Escape and the backdrop also close it. Put initial focus on the X toggle and contain keyboard focus inside while open. Restore focus to the hamburger on dismissal. Activating a route closes the Drawer and moves focus to the new page heading after navigation. Keep the download as a native link inside the Drawer so downloading does not reset the current page. Keep the visible link text and current page state. On touch layouts, controls use at least 44 × 44 CSS px targets; desktop selects use a compact 40 px height. Honor reduced-motion preferences for opening and closing transitions.

## Dashboard

- Desktop shows Market, Member and Overlap as three equal columns with visible labels. At tablet widths keep the three columns with 12 px gaps. On mobile use a vertical stack in the same order, with full-width Selects. Keep each select menu within the viewport and allow its options to scroll when needed.
- Keep the title and count above the table. Allow them to wrap together when needed. Use project table widths as starting minimums of 760 px for Dashboard and 600 px for Members, revisiting the actual column content once the details action is added. If the table exceeds its panel, keep all columns in a labelled, keyboard-focusable horizontal scroll region with a visible scrollbar and a short overflow cue. Avoid horizontal page overflow. Keep the symbol and name in one cell, allow long names and follower text to wrap, and keep currency amounts together on one line. Focused row actions must scroll into view.
- Keep pagination outside the table's horizontal scroll. On desktop and tablet the range is left and the numbered controls are right. On mobile put the range on its own line and use Previous, current page out of total pages, and Next in one row. Give both controls accessible names and disable them at the ends. Keep the existing fixed page size.
- Use the same table shell for initial load, pagination and filtering. Show HeroUI Skeletons sized to the expected cells, retain column headers and reserve body height before a response. Use previous body height on refresh where applicable. Put one concise polite loading status outside the busy table. Empty and failed responses replace placeholders with their relevant message. Keep error and empty text within the panel width.

## Members

- Desktop places member selection and summary on the left and the import card on the right, starting at the selector row. The watchlist spans both columns below. Use a 20–24 px gap. On tablet and mobile stack the member selector, summary, import, and watchlist in that order, with the import card stretching to the available width.
- The drop zone spans the card's inner width at every viewport. Let long filenames and feedback wrap. Keep the native picker available on touch and keyboard. Desktop and tablet place the Import button at the bottom right beside the explanatory text. On mobile place the text above the right-aligned button. Keep validation and result messages visible near the related controls and allow row reasons to wrap.
- Keep latest import information above the table and allow the New York timestamp and status to wrap. Apply the Dashboard table and pagination behavior, including Skeletons during member changes and page requests. Wait for a successful response before showing the empty-watchlist message.

## About

Keep the content card single-column. On desktop constrain reading lines to roughly 70 characters, with up to 40 px inner padding. Use 24 px inner padding on tablet and 16 px on mobile. Keep the steps and notes in order and wrap headings, links and list items within the card. Use “Open the Watchlist menu” as the download instruction at every width.

## Instrument details dialog

Proposed desktop frame at 1440 × 900. Center a panel up to 640 px wide with 24 px internal padding, a title with symbol and name, visible Close control, a two-column field grid, and a full-width description. Show prices in USD and indicate membership using the data from the opening screen.

On tablet keep the centered layout with at least 24 px viewport margins. On mobile use a centered panel, 16 px internal padding and safe-area spacing. Stack fields in reading order with labels above values. At every size, keep the header and close control visible while the body scrolls. Limit the panel to available viewport height, including in landscape and at text zoom. Wrap long symbols, descriptions and names, including uninterrupted text. Show “No description available” when the description is absent.

Open the same dialog from each table’s “View details” Button. Give it an accessible name from the visible title and put initial focus on Close without scrolling past the heading. Keep Tab within the dialog. Support Escape and the visible close action. On dismissal restore focus to the original row action or, if that row is gone, to the named table region. Opening a different row displays that row’s own description and data immediately, or its own loading state if fetched separately.

## Browser verification targets

Verify the shell and each route at 1440, 1024, 820, 768, 767, 390 and 320 CSS px. Include tablet and mobile landscape, 200% text zoom, and a narrow layout with the details dialog and a long description. Exercise Drawer open and close, route focus, both tables during first load and pagination, Dashboard filters, Members file selection and import feedback, About links, keyboard access to overflowed table columns, and focus return from details. Use artificially delayed responses to verify loading and failure states. Record the tested widths and outcomes with the implementation issue.
