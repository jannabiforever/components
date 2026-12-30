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
