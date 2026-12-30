<!-- Written by tests/context-menu.rules.spec.ts. Run `pnpm rules` instead of editing. -->

# Context menu

What happens inside the open menu is in [menu.md](menu.md).

## Opening

Every way in is a `contextmenu` event on the area. The browser's own menu is stopped there and nowhere else. A disabled area does neither, so an area around it can.

| Cause | Counts as | Opens | Starts on |
| --- | --- | --- | --- |
| Right click | pointer | at the point | nothing |
| Right click where the event has no `pointerType` | pointer | at the point | nothing |
| Control and click on a Mac | pointer | at the point | nothing |
| A pen held down | pointer | at the point | nothing |
| A finger held down | touch | at the point | nothing |
| A finger lifted after a hold, as on Windows | touch | at the point | nothing |
| Menu key or Shift+F10, with coordinates of the element | keyboard | beside the focused element | the first item |
| The same, with button 0 | keyboard | beside the focused element | the first item |
| The same, with coordinates 0, 0 | keyboard | beside the focused element | the first item |

A right click elsewhere in the area while the menu is open closes it, and opens it at the new point.

## Touch

Android sends `contextmenu` for a long press and iOS does not. So the area sends one itself after 500 ms, unless the browser was first.

| State | Signal | Next state |
| --- | --- | --- |
| idle | down | waiting |
| waiting | down | waiting |
| waiting | stray | idle |
| waiting | open | held |
| waiting | up | idle |
| held | down | waiting |
| held | up | idle |

A signal that is not listed for a state is ignored in it.

| Signal | When |
| --- | --- |
| `down` | One finger touches the area |
| `stray` | It moves more than 10 px, or a second finger comes down |
| `open` | The menu opens, whoever sent the event |
| `up` | The finger lifts, or the browser takes the touch over |

Lifting the finger in `held` neither closes the menu nor clicks what is under it.
