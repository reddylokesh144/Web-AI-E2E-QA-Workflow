# Google Maps Fremont Search - Functional E2E Test Plan

## Story and scope

- **Risk:** Assumed HIGH because the story has no `Risk:` field.
- **Base URL:** `https://www.google.com/maps`
- **Credentials:** None; this public search flow is logged out.
- **Acceptance criterion AC-01:** Search for "Fremont", select the Fremont location, and view a centered map with relevant points of interest.
- **Ambiguity:** The story does not specify which Fremont. Discovery found several suggestions; this plan assumes **Fremont CA**.
- **Mode:** FAST E2E.

## Atomic behaviors

1. Search suggestions include a selectable Fremont location and the user can select Fremont CA.
2. The visible map pane is centered on Fremont after selection.
3. Relevant nearby points of interest are displayed on the map.

## Shared flow

- **F1 — Select Fremont CA:** Open Google Maps, fill the `Search Google Maps` combobox with `Fremont`, then select the `Fremont CA` suggestion.

## Test cases

### TC-01 — Select Fremont CA

- **Maps to:** AC-01, atomic behavior 1
- **Category:** Happy path
- **State reset:** R1 — logged out; fresh browser context, cookies/storage cleared, navigate to base URL.
- **Test data:** Search `Fremont`; select the `Fremont CA` suggestion.
- **Bug this catches:** Selecting the Fremont CA suggestion fails to open the Fremont place and map.
- **Steps:**
  1. Navigate to `https://www.google.com/maps`.
  2. Fill the `Search Google Maps` combobox with `Fremont`.
  3. Select the `Fremont CA` suggestion.
- **Primary expected outcome:** The selected-place route identifies Fremont CA and its map.
- **Assertion shape:** One web-first assertion on the selected-place route and place coordinates.

### Coverage gap

- Atomic behaviors 2–3 (visual centering and visible POIs) have no reliable accessible locator in the current Google Maps UI. The discovery screenshot shows Fremont centered in the visible map pane when the place panel is open, along with map labels, but these are rendered in the map surface and are absent from the accessibility tree and page text. Do not claim these behaviors are automated or add a fragile visual/pixel assertion.

## Coverage summary

- **Executable cases:** 1 (TC-01)
- **Happy path:** 1
- **Validation, boundary, session, recovery, keyboard:** 0 each; not implied by this story.
- **AC-01:** Partially covered. Search/selection is automated; visual centering and POI display remain documented automation coverage gaps.
