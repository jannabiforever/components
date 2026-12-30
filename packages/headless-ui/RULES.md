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

## Hover

```mermaid
stateDiagram-v2
    [*] --> idle
    idle --> hovered: enter
    hovered --> idle: leave
    hovered --> idle: cancel
```

| State | Signal | Next state | Runs |
| --- | --- | --- | --- |
| idle | enter | hovered | `onhoverstart` |
| hovered | leave | idle | `onhoverend` |
| hovered | cancel | idle | `onhoverend` |

A signal that is not listed for a state is ignored in it.

### What starts and ends a hover

| Who | Cause | When |
| --- | --- | --- |
| Browser | `browser:pointerenter` | Starts it. A mouse or pen moved onto the element. |
| `hover` | `hover:pointermove` | Starts it. The pointer was already there when `hover` was attached or enabled, and then moved. |
| Browser | `browser:pointerleave` | Ends it. The pointer left, or the element moved, was hidden or was covered. Chromium may report the last three only when the pointer next moves. |
| `hover` | `hover:pointerover-elsewhere` | Ends it. The pointer is on something else, but the browser sent no `pointerleave`. |
| App | `app:disabled-or-removed` | Ends it. The app disabled or removed the element. |

### What is not a hover

| Who | Cause | When |
| --- | --- | --- |
| Input type | `input:touch` | Touch has no hover, in any browser. |
| Browser | `browser:mouse-after-touch` | iOS can repeat a tap as a mouse. A mouse is ignored for 500 ms after a touch. |

## Focus

```mermaid
stateDiagram-v2
    [*] --> idle
    idle --> focused: focus
    focused --> focusvisible: show
    focused --> idle: blur
    focused --> idle: cancel
    focusvisible --> idle: blur
    focusvisible --> idle: cancel
```

| State | Signal | Next state | Runs |
| --- | --- | --- | --- |
| idle | focus | focused | `onfocusstart` |
| focused | show | focusvisible | `onfocusvisiblestart` |
| focused | blur | idle | `onfocusend` |
| focused | cancel | idle | `onfocusend` |
| focusvisible | blur | idle | `onfocusvisibleend`, `onfocusend` |
| focusvisible | cancel | idle | `onfocusvisibleend`, `onfocusend` |

A signal that is not listed for a state is ignored in it.

### What starts, shows and ends focus

| Who | Cause | When |
| --- | --- | --- |
| Browser | `browser:focus` | Starts it. The user or the app moved focus here. |
| `focus` | `focus:already-there` | Starts it. The element had focus when `focus` was attached, such as from `autofocus` or before hydration. |
| Browser | `browser:with-focus` | Shows it. The element matched `:focus-visible` as soon as it got focus. |
| Browser | `browser:later-key` | Shows it. A key was pressed, and the browser then began to show focus. |
| Browser | `browser:blur` | Ends it. Focus went elsewhere, or the element was disabled or hidden. |
| Browser | `browser:window-blur` | Ends it. The window lost focus. The element gets it back, as a new start, when the window does. |
| App | `app:removed` | Ends it. The app removed the element. Firefox and WebKit send no `blur` for this. |

### When focus is shown

The browser decides, and `focus` reports its answer, so it agrees with `:focus-visible` in CSS while the window is focused. `tests/hover-focus.spec.ts` checks this table in each browser. WebKit is Playwright's, not Safari itself.

| When | Chromium | Firefox | WebKit | Same |
| --- | --- | --- | --- | --- |
| Tab moves focus to it | shown | shown | shown | yes |
| A mouse clicks a button | not shown | not shown | not shown | yes |
| A mouse clicks a text field | shown | shown | shown | yes |
| Focus was shown, then a mouse clicks the same button | shown | shown | shown | yes |
| `focus()` with nothing focused before | shown | shown | shown | yes |
| `focus()` while focus is elsewhere and not shown | not shown | not shown | not shown | yes |
| `focus({ focusVisible: false })` after Tab | not shown | not shown | not shown | yes |
| A mouse clicks a button, then a letter or arrow key is pressed | shown | not shown | shown | **no** |
| A mouse clicks a button, then Shift is pressed | shown | not shown | not shown | **no** |
| A mouse click opens a dialog, which focuses its first button | not shown | not shown | shown | **no** |
| Escape closes that dialog, and focus returns to the opener | shown | not shown | shown | **no** |

## Together

Press, hover and focus do not read each other, so any of them can be used alone. On one element:

- A mouse press keeps the hover, unless the pointer is dragged off.
- A touch press focuses the element, but never hovers it.
- `hover` still reports on a natively disabled button. `press` does not.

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
