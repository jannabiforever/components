<!-- Written by tests/closing-rules.spec.ts. Run `pnpm rules` instead of editing. -->

# What closes an overlay

The code is in `src/lib/layers/close-rules.ts`. `-` means that it cannot happen to that one.

| Cause | Dialog | AlertDialog | Sheet | Drawer | Popover |
| --- | --- | --- | --- | --- | --- |
| `user:escape` | closes | closes | closes | closes | closes |
| `user:close-button` | closes | closes | closes | closes | - |
| `user:trigger` | - | - | - | - | closes |
| `user:outside` | stays open | stays open | if `outsideClick` is `close` | if `outsideClick` is `close` | if `outsideClick` is `close` |
| `user:swipe` | - | - | - | if `swipe` is `close` | - |
| `user:handle` | - | - | - | if `swipe` is `close` | - |
| `browser:back` | closes | closes | closes | closes | closes |
| `browser:closed` | closes | closes | closes | closes | closes |
| `app:result` | closes | closes | closes | closes | - |
| `app:close` | closes | closes | closes | closes | closes |
| `app:reopen` | closes | closes | closes | closes | stays open |
| `app:removed` | closes | closes | closes | closes | closes |
| `layers:below-closed` | closes | closes | closes | closes | closes |
| `layers:other-opened` | stays open | stays open | stays open | stays open | closes |

| Cause | When |
| --- | --- |
| `user:escape` | Escape, if it is the top layer or the `EscapeRules` continue down to it. |
| `user:close-button` | A `Dialog.Close` in it. |
| `user:trigger` | Its trigger was clicked while it was open. |
| `user:outside` | A click that starts and ends outside it, and not on a layer above it. |
| `user:swipe` | It was dragged off the screen. |
| `user:handle` | A click on the handle of a drawer with one snap point. |
| `browser:back` | The Android back gesture, which follows the same `EscapeRules` as Escape. |
| `browser:closed` | The element itself was closed, such as by a form with `method="dialog"` or a call to `hidePopover()`. |
| `app:result` | The content called `close(result)`, or an alert dialog was answered with one of its buttons. |
| `app:close` | The app called `dismiss()`, or `close()` for a popover. |
| `app:reopen` | The app called `open()` while it was open. A dialog then opens again with the new data. |
| `app:removed` | The component that made it, or its content, was destroyed. |
| `layers:below-closed` | A layer below it closed. |
| `layers:other-opened` | A layer opened from below it. |

## What the app is told

| | `app:result` | Any other cause |
| --- | --- | --- |
| `open()` of a Dialog, Sheet or Drawer | the result | `undefined` |
| `open()` of an AlertDialog | `action` or `cancel` | `dismissed` |
| `onclose` of a Dialog, Sheet or Drawer | `{ cause, result }` | `{ cause }` |
| `onclose` of a Popover | - | the cause |

`onclose` runs once for each time it was open. One `useDialog` can be shown as a Dialog, a Sheet or a Drawer, so its type has the causes of all of them.

Which layer closes first, and where focus goes, is under "Layers" in [RULES.md](../RULES.md).
