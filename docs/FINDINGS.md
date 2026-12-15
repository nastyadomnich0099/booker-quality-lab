# Findings

Defects found during exploratory testing and code review of the app.
Each accessibility defect has a regression test in `tests/a11y/known-defects.a11y.spec.ts`
marked `test.fail()` — it turns red when the defect is fixed, so the fix is locked in.

| ID | Area | Severity | WCAG | Summary | Status |
| --- | --- | --- | --- | --- | --- |
| A11Y-01 | Contact form | Serious | 1.3.1, 4.1.2 | "Message" label is not connected to its textarea | To verify |
| A11Y-02 | Admin › Rooms | Serious | 1.3.1, 3.3.2, 4.1.2 | Create-room inputs have no labels | To verify |
| A11Y-03 | Admin › Rooms | Moderate | 4.1.3 | Validation error is not announced to screen readers | To verify |
| A11Y-04 | Admin › Rooms | Critical | 2.1.1, 4.1.2 | Delete-room control cannot be used with a keyboard | To verify |
| BUG-01 | Rooms API | Medium | — | `GET /api/room/{unknown id}` returns 500 instead of 404 | Confirmed |

> "To verify": found by reading the app's source code. Reproduce each one on the live site
> (keyboard + VoiceOver), add a screenshot, then change the status to "Confirmed".

---

## A11Y-01 — "Message" field has no accessible name
**Steps:** open the home page → contact form → move to the "Message" field with a screen reader.
**Expected:** the field is announced as "Message, edit text".
**Actual:** the field is announced without a name. `<label for="message">` points to an id that
does not exist; the textarea has `id="description"`. Clicking the label does not focus the field.
**Impact:** screen reader users do not know what to type. Voice control users cannot say "click Message".
**Fix:** `<label for="description">` (or change the textarea id to `message`).

## A11Y-02 — Create-room inputs have no labels
**Steps:** log in as admin → Rooms → inspect the room name, type, accessible and price inputs.
**Expected:** each input has a visible label connected with `for`/`id`.
**Actual:** only column headers above the table; the inputs have no accessible name.
**Fix:** add `<label>` elements (visually hidden if the design needs it) or `aria-labelledby`
pointing to the column headers.

## A11Y-03 — Room validation error is not announced
**Steps:** Admin → Rooms → click "Create" with an empty name.
**Expected:** the error is announced by the screen reader.
**Actual:** the error appears in a `div.alert-danger` without `role="alert"` or a live region — silent for screen reader users.
**Fix:** add `role="alert"` to the error container.

## A11Y-04 — Delete-room control is mouse-only
**Steps:** Admin → Rooms → try to reach the delete (×) icon with Tab.
**Expected:** a focusable button named "Delete room 101" that works with Enter/Space.
**Actual:** a `<span>` with an icon and `onClick` — not focusable, no role, no name.
Keyboard and screen reader users cannot delete rooms.
**Fix:** use `<button type="button" aria-label="Delete room {name}">` with the icon inside.

## BUG-01 — Unknown room id returns 500 instead of 404
**Steps:** `curl -i https://automationintesting.online/api/room/999999`
(for comparison: `curl -i https://automationintesting.online/api/room/1`).
**Expected:** `404 Not Found` for a room that does not exist.
**Actual:** `500 Internal Server Error`; the body is the default Spring Boot error response.
An existing id (`/api/room/1`) correctly returns `200`.
**Impact:** clients cannot tell "room not found" from a real server failure, so they may retry
or show a generic error, and monitoring counts a normal "not found" as a server error.
The default error body reveals that the backend runs on Spring Boot, which helps an attacker
fingerprint the stack.
**Regression test:** `tests/api/rooms.api.spec.ts` › "unknown room id returns 404", marked
`test.fail()` — it turns red when the bug is fixed; then remove the annotation.
