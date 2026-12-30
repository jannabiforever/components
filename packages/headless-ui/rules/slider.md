<!-- Written by packages/ui/tests/slider-rules.spec.ts, which says how to update it. -->

# Slider

Each thumb is a real `<input type="range">`, so the browser handles forms, Tab and Page Up and Page Down. The arrow keys, Home and End are handled here, because browsers disagree: WebKit does not mirror left and right in right-to-left text and swaps Home and End on a vertical slider, and left and right on a vertical slider differ between Chromium and Firefox.

## Keys

Where each key takes a slider from 50, with a scale of 0 to 100 and steps of 1. A vertical slider always has its minimum at the bottom.

| Key | Left-to-right | Vertical | Right-to-left | Vertical in right-to-left |
| --- | --- | --- | --- | --- |
| `ArrowUp` | 51 | 51 | 51 | 51 |
| `ArrowDown` | 49 | 49 | 49 | 49 |
| `ArrowRight` | 51 | 51 | 49 | 49 |
| `ArrowLeft` | 49 | 49 | 51 | 51 |
| `PageUp` | 60 | 60 | 60 | 60 |
| `PageDown` | 40 | 40 | 40 | 40 |
| `Home` | 0 | 0 | 0 | 0 |
| `End` | 100 | 100 | 100 | 100 |

## When one thumb reaches the other

A range slider has to say which. From 20 to 60:

| Move | `stop` | `push` |
| --- | --- | --- |
| Lower to 40 | 40 to 60 | 40 to 60 |
| Lower to 60 | 60 to 60 | 60 to 60 |
| Lower to 90 | 60 to 60 | 90 to 90 |
| Upper to 10 | 20 to 20 | 10 to 10 |

The same rule holds for keys and the pointer. The thumbs can be at the same value, and never pass each other.

## Which thumb a press takes

The nearest one. If both are at the same value, the one that can go to where the pointer is.

| Thumbs | Press at | Takes |
| --- | --- | --- |
| 20 to 60 | 10 | the lower one |
| 20 to 60 | 39 | the lower one |
| 20 to 60 | 40 | the upper one |
| 20 to 60 | 90 | the upper one |
| 50 to 50 | 30 | the lower one |
| 50 to 50 | 50 | the one the drag goes towards |
| 50 to 50 | 70 | the upper one |
| 100 to 100 | 80 | the lower one |
| 0 to 0 | 20 | the upper one |

## What changes the value

| What happens | `value` | Events |
| --- | --- | --- |
| The user drags, presses the track or a key | the new value | `input` on each change, `change` at the end |
| The user moved it before the code loaded | that value | - |
| The app sets `value` | what was set, even between two steps. The thumb shows the nearest step | - |
| The form is reset | the first value | - |
| A touch on a range slider turns out to scroll the page | what it was before the touch | `input` |
