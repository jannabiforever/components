<!-- Written by tests/rules.spec.ts. Run `pnpm rules` instead of editing. -->

# Rules

## Press

```mermaid
stateDiagram-v2
    [*] --> idle
    idle --> pointerinside: pointerdown
    idle --> keyheld: keydown
    idle --> idle: click
    pointerinside --> pointeroutside: pointerleave
    pointerinside --> released: pointerup
    pointerinside --> idle: click
    pointerinside --> idle: cancel
    pointeroutside --> pointerinside: pointerenter
    pointeroutside --> idle: pointerup
    pointeroutside --> idle: click
    pointeroutside --> idle: cancel
    keyheld --> released: keyup
    keyheld --> idle: click
    keyheld --> idle: cancel
    released --> idle: click
    released --> idle: cancel
```

| State | Signal | Next state | Runs |
| --- | --- | --- | --- |
| idle | pointerdown | pointerinside | `onpressstart` |
| idle | keydown | keyheld | `onpressstart` |
| idle | click | idle | `onpressstart`, `onpressend (completed)`, `onpress` |
| pointerinside | pointerleave | pointeroutside |  |
| pointerinside | pointerup | released |  |
| pointerinside | click | idle | `onpressend (abandoned)`, `onpressstart`, `onpressend (completed)`, `onpress` |
| pointerinside | cancel | idle | `onpressend (abandoned)` |
| pointeroutside | pointerenter | pointerinside |  |
| pointeroutside | pointerup | idle | `onpressend (abandoned)` |
| pointeroutside | click | idle | `onpressend (abandoned)`, `onpressstart`, `onpressend (completed)`, `onpress` |
| pointeroutside | cancel | idle | `onpressend (abandoned)` |
| keyheld | keyup | released |  |
| keyheld | click | idle | `onpressend (completed)`, `onpress` |
| keyheld | cancel | idle | `onpressend (abandoned)` |
| released | click | idle | `onpressend (completed)`, `onpress` |
| released | cancel | idle | `onpressend (abandoned)` |

A signal that is not listed for a state is ignored in it.

### Who makes the click

`onpress` runs only on a click, and the browser makes most of them.

| Who | Cause | When |
| --- | --- | --- |
| Browser | `browser:click` | The browser clicks after a mouse or touch release, on Enter down or Space up on a native control, or for a screen reader. An app calling `click()` looks the same. |
| `press` | `press:key` | Enter or Space on an element that is not a native control, where the browser does not click. |
| `press` | `press:touch` | A touch was released on the element and the browser did not click, such as after a long hold. Not if the app prevented `touchend`. |

### What cancels a press

| Who | Cause | When |
| --- | --- | --- |
| Browser | `browser:pointercancel` | The browser took over the pointer, usually to scroll. |
| Browser | `browser:contextmenu` | A context menu opened. |
| Browser | `browser:dragstart` | The browser started dragging the element. |
| Browser | `browser:blur` | The window lost focus, or the element did while a key was held. |
| Browser | `browser:no-keyup` | Command was released on macOS, which does not report other keys released while it was down. |
| Browser | `browser:no-click` | No click reached the element after the release. It was never made, was stopped, or landed elsewhere. |
| App | `app:disabled-or-removed` | The app disabled or removed the element. |

### What `press` stops the browser from doing

- The click Firefox makes when the pointer is released after a context menu opened.
- The repeated clicks from holding Enter.
- Scrolling on Space, on an element that is not a native control.
- Touch capture, which would hide the finger leaving the element.

## Layers

A model of stacked dialogs and popovers. `Dialog` asks it which layers Escape closes. `tests/layer-model.spec.ts` checks it against browsers.

`*` marks the focused layer. Anything a rule does not mention stays as it is.

| Signal | Rule | From | To |
| --- | --- | --- | --- |
| open:dialog | A dialog goes on top of the focused layer and takes focus. Popovers that were over that layer close. | page > dialog > popover* > popover | page > dialog > popover > dialog* |
| open:popover | A popover goes on top of the focused layer. Focus stays. Popovers that were over that layer close. | page > dialog > popover* > popover | page > dialog > popover* > popover |
| close | The top layer closes. If it had focus, focus goes to the layer below. | page > dialog > popover* > popover | page > dialog > popover* |
| escape | The same as `close`. The table below says whether the next layer closes too. | page > dialog > popover* > popover | page > dialog > popover* |
| outside | Popovers close, down to the first dialog. The dialog stays. | page > dialog > popover* > popover | page > dialog* |
| focus:up | Focus moves to the next layer up. | page > dialog > popover* > popover | page > dialog > popover > popover* |
| focus:down | Focus moves to the next layer down, but never out of a dialog. | page > dialog > popover* > popover | page > dialog* > popover > popover |

After Escape closes a layer (columns), the layer below it (rows):

| | dialog | popover |
| --- | --- | --- |
| dialog | stop | stop |
| popover | stop | stop |

These are what browsers do. An app can choose `continue` for any pair, to close the lower layer too.

### Where browsers differ from the model

- A top layer that is removed from the document, instead of closed, loses its focus. No layer has it, not even under a dialog.
- Closing a focused popover while another popover is open anywhere below it loses its focus too. Browsers only give focus back for the first popover.
- Playwright's WebKit lets `focus()` leave a dialog for the layer below when there is another dialog further down. Real Safari is not tested.
- Layers opened without a click or key press each can close together on one Escape in Chromium.
- A layer that is not inside the popover it was opened from closes that popover.
- Holding Escape down closes one layer after another. `Dialog` counts it as one press.
