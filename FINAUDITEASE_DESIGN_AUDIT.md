# FinAuditEase design audit

## Scope reviewed

The codebase has a React/Vite main application and an independently routed admin entry point. The review covered the public landing page and its sections, public and authenticated routes, role-aware dashboards, shared cards/forms/tables, navigation and layout shells, admin views, notifications, communication, checklists, documents, reviews, global styles, locale resources, mock-data gates, and the API endpoint contract. The prompt referenced `src/service/endpoint.ts`; this repository uses `src/services/api/endpoints.ts`.

## Findings

- The existing brand palette is based on Sabi Africa emerald, with five supported locales. Typography was declared as Poppins in multiple entry points and CSS overrides, so font rendering could differ between routes and the separate admin surface.
- Shared cards, form fields, tables, buttons and page headers used uneven spacing, border strength and type scale. Many feature pages also have local styles, so the shared foundation alone cannot guarantee identical treatment everywhere.
- The public page has translated product sections and a centered hero. Its previous typography, spacing and section hierarchy did not give the headline and actions enough visual priority.
- The public solution visualization contains illustrative identifiers, filenames, dates and workflow statuses; review whether those examples can be mistaken for production records.
- The security section contains product assertions about encryption, retention and data isolation. Verify those against product and service documentation before changing its wording.
- Main platform navigation groups accounting, audit and account areas. The admin platform has a separate route tree and shell; this separation must remain intact.
- Role dashboards use role-aware branches and API-backed hooks for engagements, requests and checklists, with the existing explicitly enabled mock-data path. Dashboard restyling must continue to use those sources.
- The Sage reference demonstrates clear product groupings and section hierarchy. The PrepAI reference could not be reliably inspected in the available browser, so no specific claims about it informed the implementation.

## Improvements implemented

- Set Manrope as the shared font in both app entry points, the global tokens and the inspected route-specific font declarations, including the standalone product connection page.
- Tuned shared typography, card, table, button, form and page-container foundations, plus layout shell overflow and mobile gutter behavior.
- Refined the landing hero as a centered headline, existing supporting text and existing actions, without adding marketing copy or a static mockup.
- Improved the two manager dashboard card treatments and aligned accounting/audit accents with the Sabi green palette while retaining existing summary information and API-backed data.
- Applied consistent typography declarations to the reviewed admin, authentication, communication, review, document, chart and public-page styles.
- Preserved locale resources and the existing admin/main separation. No website text or translations were changed in this pass.

## Remaining review work

The global and selected shared styles are improved, but feature-specific cards and layouts still require a complete visual sweep at desktop, tablet and mobile widths. No browser-based visual review was completed. Authentication, permissions, API workflows and responsive interactions were not manually exercised. A full page-by-page redesign and confirmation of all security claims remain outstanding.
