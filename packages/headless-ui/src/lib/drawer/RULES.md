<!-- Written by tests/drawer-rules.spec.ts. Run `pnpm rules` instead of editing. -->

# Drawer rules

A drawer is a dialog, so Escape follows the `EscapeRules` of the provider.

## Dragging

```mermaid
stateDiagram-v2
    [*] --> idle
    idle --> held: hold
    held --> dragging: take
    held --> idle: yield
    held --> idle: release
    held --> idle: cancel
    dragging --> dragging: move
    dragging --> idle: release
    dragging --> idle: cancel
```

| State | Signal | Next state | The drawer |
| --- | --- | --- | --- |
| idle | hold | held | stays |
| held | take | dragging | starts to follow the pointer |
| held | yield | idle | stays |
| held | release | idle | stays |
| held | cancel | idle | stays |
| dragging | move | dragging | follows the pointer |
| dragging | release | idle | goes to a rest, see below |
| dragging | cancel | idle | goes back to where it rested |

A signal that is not listed for a state is ignored in it.

| Signal | When |
| --- | --- |
| hold | A finger or pen goes down anywhere in the drawer, or a mouse on its handle. |
| take | The first movement turns out to be for the drawer. |
| yield | The first movement turns out to be for the content. |
| move | The pointer moves. |
| release | The pointer goes up. |
| cancel | The browser takes the pointer away. |

| What cancels | When |
| --- | --- |
| `browser:pointercancel` | The browser took over the pointer, such as for a system gesture. |
| `browser:lostpointercapture` | Something else captured the pointer. |

Sliders, text areas, selects, editable text and anything with `data-drawer-no-drag` never start a drag.

## Scroll or drag

The browser would decide this by itself. Here the first movement of 1 px by touch, or 4 px by mouse or pen, decides it until the pointer goes up.

| Movement | At its largest snap point | Content can scroll that way | Goes to |
| --- | --- | --- | --- |
| towards its edge | no | no | drawer |
| towards its edge | no | yes | content |
| towards its edge | yes | no | drawer |
| towards its edge | yes | yes | content |
| away from its edge | no | no | drawer |
| away from its edge | no | yes | drawer |
| away from its edge | yes | no | content |
| away from its edge | yes | yes | content |
| along its edge | no | no | content |
| along its edge | no | yes | content |
| along its edge | yes | no | content |
| along its edge | yes | yes | content |

While text is selected, a touch towards the edge counts as if the content can scroll.

## Letting go

The drawer goes to the rest nearest to where it would be 250 ms later at the same speed. Rests are its snap points, and closed if `swipe` is `close`.

For a drawer of 600 px with the snap points `200px` and `full`:

| Off the screen | Speed | Goes to |
| --- | --- | --- |
| 150 px | still | full |
| 250 px | still | 200px |
| 250 px | 1 px/ms in | full |
| 250 px | 1.5 px/ms out | closed |
| 450 px | still | 200px |
| 550 px | still | closed |

Past its last rest a drawer gives way less and less: pulling 100 px moves it 24 px, and never more than 48.

## Without dragging

- A click on the handle goes to the next snap point, and after the last to the first. With one snap point it closes the drawer, if `swipe` is `close`.
- When Tab reaches something that is off the screen, the drawer goes to the first snap point that shows it.
- A click outside closes it if `outsideClick` is `close`, and only if it is the top layer.
