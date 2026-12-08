# Design discussion

The sidebar brand is **Watchlist**. The navigation labels are Dashboard, Members, About, and Download demo CSV.

The Dashboard and member watchlist tables need a visible loading state when a page is requested, including pagination and filter changes. Keep the table structure stable during loading and provide an accessible status. Show errors when loading fails.

On Members, use a full-width CSV drag-and-drop zone inside the import card with an accessible file picker. Place the Import button at the bottom right of the card. The card can extend up to the member selector row. Support keyboard and touch users as well as drag and drop.

The user accepted the Members desktop upload layout and requested that each page heading include the corresponding navigation icon. Updated desktop mockups show the requested icons.

The screen mockups are [Dashboard](design/dashboard-desktop-v2.png), [Members](design/members-desktop-v2.png), and [About](design/about-desktop-v2.png). They are supplemented by the agreed responsive specification and newer concepts below.

## New design concepts for discussion

- [Instrument details on desktop and mobile](design/instrument-details-concept.png): a HeroUI Modal opens from a per-row “View details” action, with a description and a close control. The three-dot actions in this generated illustration are illustrative; use a directly identifiable details action. The image's pagination count is outdated: the agreed size is 15 rows per page.
- [Navigation toggle states](design/drawer-toggle-concept.png) and [mobile drawer concept](design/drawer-concept.png): the same square button shows a hamburger when closed and X when open. Animate the icon transition and drawer, respecting reduced-motion settings. The generated concepts are illustrative: the toggle must stay in the same location, and use 15 rows per page. The older mobile concept shows a separate close icon; follow the written single-toggle requirement instead.
- [Loading instrument rows](design/skeleton-concept.png): HeroUI Skeleton placeholders preserve the table structure while instruments load, including filters and page changes. The image illustrates the pattern, not the exact number of placeholder rows or final action column.

These are raster concepts, not Figma components. Use the real HeroUI components and linked Figma kit frames in the [component handoff](design/component-handoff.md). Existing desktop mockups predate the drawer, details action, skeleton, and 15-row decision; the written requirements above take precedence over conflicting illustrative details.

The accepted [responsive specification](design/responsive-spec.md) covers screen layouts, loading, drawer and dialog interactions, as clarified in the agreement below.

## Agreement

On 2026-12-08 the user accepted the proposed design, including the responsive layouts, Drawer, Skeleton loading and instrument details concept. Follow the written specifications where the illustrative images conflict with the agreed 15-row page size or single animated hamburger/X toggle. Implement the details dialog in the subsequent issue.

The user clarified that on desktop the opened navigation occupies space and pushes the content right, as in the approved mockup; it must not cover the page. Match icon placement to the mockup.
