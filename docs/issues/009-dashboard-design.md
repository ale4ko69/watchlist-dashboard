# Dashboard redesign

Apply the visual language of the user's Stock Dashboard to Watchlist Dashboard using HeroUI React v3 and the linked HeroUI Figma Kit, while preserving import, filters, pagination and session behavior.

The user accepted the design on 2026-12-08; see the [agreement and design references](../design-notes.md).

## Design and acceptance

- Use the existing desktop mockups and the updated [design notes](../design-notes.md), including the left navigation drawer, the 15-row page size and Skeleton loading states.
- The user requested a single square toggle for HeroUI Drawer: show a hamburger when closed and an X when open; animate the icon and drawer transitions, respecting reduced motion. Cover desktop, tablet and mobile, keyboard and focus behavior.
- Show HeroUI Skeleton placeholders when instruments load, including page and filter changes on Dashboard and Members. Expose an accessible loading status and keep table geometry stable.
- Present updated concepts and responsive specification for agreement before implementing the new UI. Record the decisions and links in the issue. The instrument details dialog is tracked separately in [issue 010](010-instrument-details.md).
- Verify Dashboard, Members and About in a browser at desktop and mobile widths; run relevant UI, API and browser tests and review before committing.

Draft references: [drawer toggle](../design/drawer-toggle-concept.png), [skeleton](../design/skeleton-concept.png), [component handoff](../design/component-handoff.md), [responsive specification](../design/responsive-spec.md).
