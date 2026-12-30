<!-- Written by tests/toast.rules.spec.ts. Run `pnpm rules` instead of editing. -->

# Toast

## Timer

Each toast on screen has its own timer. A stopped timer goes on with the time it had left.

| While | All timers |
| --- | --- |
| The pointer is over any toast | stop |
| Focus is in any toast | stop |
| The page is hidden, such as in another tab | stop |
| A dialog is open | run |

| Event | That toast |
| --- | --- |
| Its time is over | closes |
| Its time is `forever`, or it is loading | has no timer |
| It is updated, or its promise settles | starts its new time from the beginning |
| Newer toasts take its room | leaves the screen with its timer stopped, and comes back when there is room |
| It arrives while the pointer or focus is in the toasts and they are full | is announced, and waits |

## Keys

| Focus is | Hotkey | Escape |
| --- | --- | --- |
| outside the toasts | Focus goes to the newest toast | Nothing: the page or the dialog gets the key |
| inside the toasts | Focus goes back to what had it before the toasts | Focus goes back to what had it before the toasts |

Without a toast on screen the hotkey does nothing.

## Closing the toast that has focus

| Focus got there by | Then |
| --- | --- |
| keyboard | Focus goes to the next older toast, or else the next newer one, or else back |
| pointer | Focus goes back to what had it before the toasts |

If that element is gone, focus is on the page.

## Presses

A press that starts or ends on a toast is neither inside nor outside any popover or dialog, so it closes none of them.

## Announcements

| Kind | Live region |
| --- | --- |
| default | polite |
| success | polite |
| info | polite |
| warning | polite |
| error | assertive |
| loading | polite |
