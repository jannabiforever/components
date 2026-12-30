<!-- Written by tests/carousel.rules.spec.ts. Run `pnpm rules` instead of editing. -->

# Carousel

The code is in `src/lib/carousel`. Stops are counted from 0.

## Where it can stop

Five slides of 100 pixels in a viewport of 300. It never scrolls past the content, so some slides share a stop.

| `align` | Stops, in pixels | Stop of each slide |
| --- | --- | --- |
| `start` | 0, 100, 200 | 0, 1, 2, 2, 2 |
| `center` | 0, 100, 200 | 0, 0, 1, 2, 2 |
| `end` | 0, 100, 200 | 0, 0, 0, 1, 2 |

## What moves it

| State | Meaning |
| --- | --- |
| resting | At a stop. |
| following | A person or the browser is scrolling. The index is the nearest stop. |
| going | On the way to a stop that was asked for. The index is already that stop. |

From stop 1:

| State | Signal | Next state | Index |
| --- | --- | --- | --- |
| resting | go | going | 3 |
| resting | grab | following | 1 |
| resting | scroll | following | 2 |
| following | go | going | 3 |
| following | scroll | following | 2 |
| following | settle | resting | 2 |
| going | go | going | 3 |
| going | grab | following | 1 |
| going | settle | resting | 2 |

A signal that is not listed for a state changes nothing.

| Signal | When |
| --- | --- |
| go | A button, a key, autoplay, a released mouse drag or the app asked for stop 3 |
| grab | A wheel, a finger or a mouse drag took over |
| scroll | The browser scrolled, and stop 2 is the nearest |
| settle | Scrolling ended nearest to stop 2 |

## What each key does

Only while focus is on the viewport itself or on the previous or next button. Keys pressed in a slide belong to what is in the slide.

| `axis` | Direction | next | previous | first | last |
| --- | --- | --- | --- | --- | --- |
| `horizontal` | ltr | ArrowRight | ArrowLeft | Home | End |
| `horizontal` | rtl | ArrowLeft | ArrowRight | Home | End |
| `vertical` | ltr | ArrowDown | ArrowUp | Home | End |
| `vertical` | rtl | ArrowDown | ArrowUp | Home | End |

## Where a move goes

With 5 stops:

| `ends` | From | next | previous | first | last |
| --- | --- | --- | --- | --- | --- |
| `stop` | 0 | 1 | stays | stays | 4 |
| `stop` | 2 | 3 | 1 | 0 | 4 |
| `stop` | 4 | stays | 3 | 0 | stays |
| `wrap` | 0 | 1 | 4 | stays | 4 |
| `wrap` | 2 | 3 | 1 | 0 | 4 |
| `wrap` | 4 | 0 | 3 | 0 | stays |

## Where a mouse drag ends

Dragging from stop 1 of 5, with 300 pixels between stops. Speed is in pixels per millisecond when let go. For touch the browser decides, and `fling` sets `scroll-snap-stop`.

| Dragged | Speed | `fling: one` | `fling: many` |
| --- | --- | --- | --- |
| 100 | 0 | 1 | 1 |
| 200 | 0 | 2 | 2 |
| 500 | 0 | 2 | 3 |
| 20 | 0.5 | 2 | 2 |
| 20 | -0.5 | 0 | 0 |
| 200 | 3 | 2 | 4 |

## Autoplay

These make it wait. It goes on afterwards, with a full delay.

| Reason | When |
| --- | --- |
| moving | The carousel is not `resting`. |
| hover | A mouse is over the slides. |
| focus | Keyboard focus is in the carousel, but not on its play button. |
| hidden | The page is in a hidden tab. |

These turn it off until the play button is pressed.

| Reason | When |
| --- | --- |
| toggled | The play button was pressed. |
| person-moved | A person went to another stop, by any means. |
| reached-end | It is at the last stop, and `ends` is `stop`. |
| reduced-motion | The system asks for reduced motion. The play button can still turn it on. |

## What the browser does

- It scrolls by touch, trackpad and wheel, and snaps to a stop. `fling` and `pastEnd` choose how.
- It scrolls to a slide when something in it gets focus, so Tab reaches every slide.
- It does not scroll by dragging with a mouse. `mouse: drag` adds that.
