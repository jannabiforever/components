<!-- Written by tests/sidebar-rules.spec.ts. Run `pnpm rules` instead of editing. -->

# Sidebar rules

On a wide screen it is `expanded` or `collapsed`. On a narrow screen it is a sheet, `open` or `closed`.

| Signal | expanded | collapsed | open | closed |
| --- | --- | --- | --- | --- |
| `user:trigger` | collapsed | expanded | closed | open |
| `user:rail` | collapsed | expanded | ignored | ignored |
| `user:shortcut` | collapsed | expanded | closed | open |
| `user:dismiss` | ignored | ignored | closed | ignored |
| `user:follow` | ignored | ignored | closed | ignored |
| `browser:widen` | ignored | ignored | as it was when last wide | as it was when last wide |
| `browser:narrow` | closed | closed | ignored | ignored |
| `app:toggle` | collapsed | expanded | closed | open |
| `app:show` | ignored | expanded | ignored | open |
| `app:hide` | collapsed | ignored | closed | ignored |

`onstatechange` runs for `user:` and `browser:` signals that are not ignored, and not for `app:` ones.

| Signal | When |
| --- | --- |
| `user:trigger` | A trigger was clicked, tapped, or pressed with Enter, Space or a screen reader. |
| `user:rail` | The strip along the edge was clicked. |
| `user:shortcut` | The shortcut was pressed. Ignored in rich text, and under another dialog. |
| `user:dismiss` | Escape, a click outside, a close button in the sheet, or another part of the app closed the sheet as a dialog. |
| `user:follow` | A link in the sheet was followed in this tab, and `follow` is `close`. |
| `browser:widen` | The window became wider than `narrow` allows: resized, zoomed or turned. |
| `browser:narrow` | The window became narrow. |
| `app:toggle` | `toggle()` was called. |
| `app:show` | `show()` was called. |
| `app:hide` | `hide()` was called. |

## Left to the browser

- If it collapses to `offcanvas` while focus is inside it, the focus is lost. That can happen with the shortcut.
