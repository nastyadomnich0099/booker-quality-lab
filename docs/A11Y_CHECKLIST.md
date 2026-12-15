# Manual accessibility checklist

Automated scans (axe) catch roughly a third of WCAG issues. This checklist covers the rest.
Run it for every new page or major UI change. Record results in docs/FINDINGS.md.

## Keyboard (no mouse)
- [ ] Every interactive element is reachable with Tab / Shift+Tab
- [ ] Focus order follows the visual order
- [ ] Focus is always visible and not hidden by sticky headers or banners (WCAG 2.2 — 2.4.11)
- [ ] Enter / Space activate buttons and links; Esc closes dialogs
- [ ] No keyboard traps; focus returns to the trigger after a dialog closes
- [ ] "Skip to content" link exists and works

## Screen reader (VoiceOver on macOS / iOS, NVDA on Windows)
- [ ] Page title and one h1 describe the page; heading levels are not skipped
- [ ] Landmarks: header, nav, main, footer
- [ ] Every form field announces its label, type and required state
- [ ] Errors are announced when they appear and are linked to their field
- [ ] Buttons and links have meaningful names (no "click here", no empty icon buttons)
- [ ] Images: informative ones have useful alt text, decorative ones have `alt=""`
- [ ] Dynamic content (success messages, loading) is announced through live regions

## Visual
- [ ] Text contrast at least 4.5:1 (3:1 for large text and UI components)
- [ ] Information is not given by colour alone
- [ ] Page works at 200% zoom and reflows at 320 px width without horizontal scrolling
- [ ] Targets are at least 24×24 px or well spaced (WCAG 2.2 — 2.5.8)

## Forms and authentication
- [ ] Password managers can paste into login fields (WCAG 2.2 — 3.3.8)
- [ ] Users are not asked to re-enter information already given (WCAG 2.2 — 3.3.7)

## Mobile (iOS VoiceOver)
- [ ] Swipe order is logical; every element is reachable
- [ ] Works in portrait and landscape
- [ ] Text scales with Dynamic Type / browser text size
