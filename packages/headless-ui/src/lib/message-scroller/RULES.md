<!-- Written by tests/message-scroller-rules.spec.ts. Run `pnpm rules` instead of editing. -->

# Message scroller rules

It is either `free` or `following`. The last cause decides, whatever the mode was before.

| Who | Cause | With `autoScroll` | Without | When |
| --- | --- | --- | --- | --- |
| Reader | `reader:moved-up` | free | free | Started to scroll up by wheel, touch or key, or the position moved up in any other way, such as by scrollbar or find in page. The smallest move counts. |
| Reader | `reader:reached-end` | following | free | Scrolled down to within `scrollEdgeThreshold` of the end. |
| App | `app:scrolled-to-end` | following | free | `scrollToEnd()`, or a press on the end button. |
| App | `app:jumped` | free | free | `scrollToMessage()`, `scrollToStart()`, or a press on the start button. |
| Scroller | `scroller:placed-at-end` | following | free | The list opened, a new turn was shown, or `autoScroll` changed, with the end in view. |
| Scroller | `scroller:placed-above-end` | free | free | The same, with more below. For example, a new turn came with a long reply. |

## When the content changes

| Mode | Change | Action |
| --- | --- | --- |
| free | new-turn | show-turn |
| free | resize | keep-place |
| following | new-turn | show-turn |
| following | resize | go-to-end |

- `new-turn`: An item with `anchor` was added after every known item.
- `resize`: Anything else: a reply grew, older messages loaded, the viewport changed size.
- `show-turn`: The new turn moves near the top, below `scrollPreviousItemPeek` of the item before it. Empty room is added below, and shrinks as the reply fills it.
- `keep-place`: The first item in view stays where it is on the screen.
- `go-to-end`: It scrolls to the end.

With `prepend: 'browser'`, `keep-place` does nothing, and CSS scroll anchoring does what it can.

If no known item is left, the list opens again at `defaultScrollPosition`.

## Limits

- `keep-place` holds the top of an item. If an image loads inside the item being read, the text below the image moves.
- While a finger is still scrolling on iOS, holding the place can stop the momentum.
