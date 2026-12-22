# Google Maps Fremont Search — Discovery Findings

**Mode:** FAST E2E  
**Status:** Discovery only; no per-case exploratory execution was performed.

## Verified discovery

- Base URL loads the public Google Maps interface without authentication.
- The search field is exposed as the `Search Google Maps` combobox.
- Filling `Fremont` offers `Fremont CA`, `Fremont NE`, `Fremont OH`, `Fremont Ln Plano, TX`, and `fremont street las vegas`. The story is ambiguous; the plan uses `Fremont CA`.
- Selecting `Fremont CA` displays the place details with heading `Fremont` and subheading `California`.
- Shared flow **F1 — Select Fremont CA:** open the base URL, fill the search combobox with `Fremont`, select the `Fremont CA` option.
- After selection, the URL was:
  `https://www.google.com/maps/place/Fremont,+CA/@37.530318,-122.1744551,11z/...`
- The selected place coordinates exposed by the route are `37.5485396,-121.988583`. The route `@lat,lon` is not a reliable representation of the visible map-pane center when the place panel overlays half the viewport.
- The failure screenshot shows the remaining map pane to the right of the open place panel; Fremont is approximately centered in that pane. The initial route-coordinate assertion was therefore an automation defect, not evidence of an application defect.
- Nearby map labels (including parks and ecological reserves) are drawn on the map surface, but the accessibility snapshot and `document.body.innerText` do not expose POI names as text or stable accessible controls.
- Screenshot captured only to inspect the map-rendered labels: [maps-discovery.png](maps-discovery.png).

## Locator inventory and quirks

- Search: `getByRole('combobox', { name: 'Search Google Maps' })`.
- Fremont suggestion: `getByRole('option', { name: 'Fremont CA' })`.
- Place detail heading: `getByRole('heading', { name: 'Fremont', exact: true })`; the location is also identified by a `California` subheading.
- Google Maps initially displayed its default area (Frisco) before search; do not assume the initial map center is related to Fremont.
- Map viewport coordinates are encoded in the selected-place URL. Map-drawn POIs are visual map labels, not accessible page text in this run.
- No shared account, login, or test credentials are needed.

## Step 3 — FAST execution status

No separate exploratory cases were executed; the initial automation run is responsible for verifying planned scenarios. TC-01 is **NOT_RUN** in exploratory execution. There are no other planned cases.

## Step 5 — Failure analysis

- Initial TC-01 failure: **automation defect**. The first assertion treated the route's `@lat,lon` coordinates as the map-pane center; the saved screenshot showed the selected Fremont view centered within the visible map area.
- Fix: assert the selected Fremont CA place route and its place coordinates instead. This verifies selection, not the visual position of map-rendered labels.
- No confirmed application defect. POI visibility and visual centering remain automation coverage gaps because the map surface does not expose a stable accessible marker/label in this run.
