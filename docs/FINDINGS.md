# Findings

Defects found during exploratory testing and code review of the app.
Each accessibility defect has a regression test in `tests/a11y/known-defects.a11y.spec.ts`
marked `test.fail()` — it turns red when the defect is fixed, so the fix is locked in.

| ID | Area | Severity | WCAG | Summary | Status |
| --- | --- | --- | --- | --- | --- |
| A11Y-01 | Contact form | Serious | 1.3.1, 4.1.2 | "Message" label is not connected to its textarea | Confirmed |
| A11Y-02 | Admin › Rooms | Serious | 1.3.1, 3.3.2, 4.1.2 | Create-room inputs have no labels | Confirmed |
| A11Y-03 | Admin › Rooms | Moderate | 4.1.3 | Validation error is not announced to screen readers | To verify |
| A11Y-04 | Admin › Rooms | Critical | 2.1.1, 4.1.2 | Delete-room control cannot be used with a keyboard | Confirmed |
| A11Y-05 | Footer | Serious | 1.4.3 | Footer links have insufficient colour contrast | Confirmed |
| A11Y-06 | Footer | Serious | 2.4.4, 4.1.2 | Social icon links have no accessible name | Confirmed |
| A11Y-07 | Home › Booking | Critical | 1.3.1, 4.1.2 | Check In / Check Out date inputs have no labels | Confirmed |
| A11Y-08 | Admin | Serious | 1.4.3 | Logout button has insufficient colour contrast | Confirmed |
| BUG-01 | Rooms API | Medium | — | `GET /api/room/{unknown id}` returns 500 instead of 404 | Confirmed |
| BUG-02 | Rooms API / Admin › Rooms | Medium | — | A whitespace-only room name is accepted | Confirmed |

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
**axe:** `label` (critical) on `#description`.
Confirmed by axe scan.

## A11Y-02 — Create-room inputs have no labels
**Steps:** log in as admin → Rooms → inspect the room name, type, accessible and price inputs.
**Expected:** each input has a visible label connected with `for`/`id`.
**Actual:** only column headers above the table; the inputs have no accessible name.
**Fix:** add `<label>` elements (visually hidden if the design needs it) or `aria-labelledby`
pointing to the column headers.
**axe:** `label` (critical) on `#roomName`, `#roomPrice`; `select-name` (critical) on `#type`, `#accessible`.
Confirmed by axe scan.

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
Verified manually in Chrome (keyboard only).
**Fix:** use `<button type="button" aria-label="Delete room {name}">` with the icon inside.

## A11Y-05 — Footer links have insufficient contrast
**axe rule:** `color-contrast` · **WCAG:** 1.4.3 Contrast (Minimum), AA · **Impact:** serious
**Pages:** home page, contact form with validation errors (the footer is on every public page).
**Elements (4):** `<a href="http://www.mwtestconsultancy.co.uk">Mark Winteringham</a>`,
`<a href="/cookie">Cookie-Policy</a>`, `<a href="/privacy">Privacy-Policy</a>`, `<a href="/admin">Admin panel</a>`
(all inside the footer `<small>` line).
**Expected:** text contrast ≥ 4.5:1.
**Actual:** the link colour on the dark footer background is below 4.5:1.
**User impact:** low-vision users and anyone on a bright screen or in sunlight cannot read the
legal links (cookie and privacy policy) or find the admin link.
**Fix:** darken the link colour (or lighten the background) until the ratio is ≥ 4.5:1.
Confirmed by axe scan.

## A11Y-06 — Footer social icons have no accessible name
**axe rule:** `link-name` · **WCAG:** 2.4.4 Link Purpose (In Context), A; 4.1.2 Name, Role, Value, A · **Impact:** serious
**Pages:** home page, contact form with validation errors.
**Elements (3):** `<a href="#" class="btn btn-sm btn-outline-light rounded-circle"><i class="bi bi-facebook"></i></a>`
and the same for `bi-instagram` and `bi-twitter` — icon only, no text.
**Expected:** each link is announced with a name ("Facebook", "Instagram", "Twitter").
**Actual:** screen readers announce "link" with no name (or read the `#` URL).
**User impact:** screen reader users hear three identical unnamed links and cannot tell where they go;
voice control users cannot activate them by name.
**Fix:** add `aria-label="Facebook"` (etc.) to each link and `aria-hidden="true"` on the icon.
(The links also point to `#` — they go nowhere.)
Confirmed by axe scan.

## A11Y-07 — Booking date inputs have no labels
**axe rule:** `label` · **WCAG:** 1.3.1 Info and Relationships, A; 4.1.2 Name, Role, Value, A · **Impact:** critical
**Pages:** home page, contact form with validation errors ("Check Availability" section).
**Elements (2):** `<input class="form-control" type="text" value="15/12/2026">` (Check In) and the
Check Out input — both inside `.react-datepicker__input-container`.
(The third `label` node on these pages, `#description`, is A11Y-01.)
**Expected:** the visible "Check In" / "Check Out" text is a `<label>` connected to its input.
**Actual:** the text is not connected (`for`/`id` missing); the inputs have no accessible name.
**User impact:** screen reader users hear "edit text, 15/12/2026" twice and cannot tell check-in from
check-out — they can book the wrong dates.
**Fix:** `<label for="checkin">Check In</label>` + matching `id` on the input (same for Check Out).
Confirmed by axe scan.

## A11Y-08 — Admin Logout button has insufficient contrast
**axe rule:** `color-contrast` · **WCAG:** 1.4.3 Contrast (Minimum), AA · **Impact:** serious
**Pages:** admin login page, admin rooms page.
**Elements:** `<button class="btn btn-outline-danger my-2 my-sm-0">Logout</button>` in the dark navbar.
Data-dependent, same rule: `#details > span` ("No features added to the room", grey text) on the
admin rooms page, when a room without features exists.
**Expected:** text contrast ≥ 4.5:1.
**Actual:** red outline text on the dark navbar is below 4.5:1.
**User impact:** low-vision admins struggle to find Logout, so they may leave the session open on a
shared computer.
**Fix:** use a lighter red or a solid button variant on the dark navbar; darken the grey
"No features" text.
Note: the Logout button is also shown on the login page before the user has logged in.
Confirmed by axe scan.

## BUG-01 — Unknown room id returns 500 instead of 404
**Steps:** `curl -i https://automationintesting.online/api/room/999999` (also `/api/room/0`)
(for comparison: `curl -i https://automationintesting.online/api/room/1`).
Non-numeric or negative ids (`/abc`, `/-1`) do return 404 — only unknown numeric ids hit the 500.
**Expected:** `404 Not Found` for a room that does not exist.
**Actual:** `500 Internal Server Error`; the body is the default Spring Boot error response.
An existing id (`/api/room/1`) correctly returns `200`.
**Impact:** clients cannot tell "room not found" from a real server failure, so they may retry
or show a generic error, and monitoring counts a normal "not found" as a server error.
The default error body reveals that the backend runs on Spring Boot, which helps an attacker
fingerprint the stack.
**Regression test:** `tests/api/rooms.api.spec.ts` › "unknown room id returns 404", marked
`test.fail()` — it turns red when the bug is fixed; then remove the annotation.

## BUG-02 — A whitespace-only room name is accepted
**Steps:** log in as admin → Rooms → type three spaces into the room name, set a price → "Create".
Or through the API: `POST /api/room` (admin `token` cookie) with `{"roomName": "   ", "type": "Single", "accessible": false, "roomPrice": 100, "features": []}`.
**Expected:** `400` with "Room name must be set", the same as for an empty name; no room is created.
**Actual:** `201 Created`; a room named `"   "` appears in the list (blank row in the admin panel,
nameless card on the home page). An empty name is correctly rejected with `400`.
**Impact:** blank rooms can be created and booked; they look broken to guests and are hard to
find in the admin panel.
**Screenshot:** [blank room name in the admin room list](screenshots/bug-02-blank-room-name.png)
**Likely cause:** the room name is validated with `@NotNull`/`@NotEmpty` instead of `@NotBlank`
(or the value is not trimmed before validation).
**Regression test:** `tests/e2e/admin-rooms.spec.ts` › "admin cannot create a room with a
whitespace-only name", marked `test.fail()` — it turns red when the bug is fixed; then remove the annotation.
