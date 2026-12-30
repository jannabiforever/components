<!-- Written by packages/ui/tests/chart.rules.spec.ts. Do not edit by hand. -->

# Active point of a chart

The code is in `src/lib/chart/cursor-rules.ts`. The tooltip shows the active point.

| Active because of | `point` | `leave` | `focus` | `step` | `dismiss` | `blur` |
| --- | --- | --- | --- | --- | --- | --- |
| nothing (`idle`) | follow | stay | resume | move | stay | stay |
| `pointer` | follow | clear | stay | move | clear | clear |
| `keyboard` | follow | stay | stay | move | clear | clear |

Events:

- `point`: the mouse, pen or finger is over a point.
- `leave`: the mouse or pen left the points, or something outside the chart was pressed. Lifting a finger is not a `leave`, so a tapped value stays.
- `step`: a key from the table below.
- `dismiss`: Escape.

Effects:

- `stay`: nothing changes.
- `follow`: the point under the pointer becomes active.
- `resume`: the last active point, or the first one, becomes active.
- `move`: Home and End go to the ends, and the arrow keys to the point beside the active one. With no active point, the arrow keys `resume`.
- `clear`: no point is active.

If the data gets shorter and the active point is gone, the chart is `idle`.

## Keys

| Points run | Keys |
| --- | --- |
| horizontal | ArrowLeft: previous, ArrowRight: next, Home: first, End: last |
| vertical | ArrowUp: previous, ArrowDown: next, Home: first, End: last |
| circular | ArrowLeft: previous, ArrowUp: previous, ArrowRight: next, ArrowDown: next, Home: first, End: last |

Left and right mean the same in right-to-left pages, because the chart is drawn left to right there too. Movement stops at both ends.

## Escape

With no active point, a chart ignores Escape. Otherwise the app chooses:

- `cursor` (default): only the point is cleared. A dialog around the chart needs a second Escape.
- `cursor-and-outside`: the point is cleared, and whatever is around the chart sees the key too.
