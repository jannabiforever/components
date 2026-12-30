<!-- Written by packages/ui/tests/resizable-rules.spec.ts, which says how to update it. -->

# Resizable rules

## Keys on a handle

What happens to the panel before the handle. "-" is left to the browser.

| Key | Horizontal | Horizontal, right to left | Vertical |
| --- | --- | --- | --- |
| ArrowLeft | smaller by a step | larger by a step | - |
| ArrowRight | larger by a step | smaller by a step | - |
| Home | as small as it can be | as small as it can be | as small as it can be |
| End | as large as it can be | as large as it can be | as large as it can be |
| Enter | collapses, or opens to its last size | collapses, or opens to its last size | collapses, or opens to its last size |
| ArrowUp | - | - | smaller by a step |
| ArrowDown | - | - | larger by a step |

If the panel before the handle cannot collapse, Enter works on the one after it. If neither can, it does nothing.

## Where a handle goes

The handle goes to the allowed place nearest to the pointer. An arrow key always goes to another place if there is one. The panels nearest to the handle change first. Only the two beside it collapse or open.

Each panel here has a minimum of 100, and the first can collapse to 0.

| What | Sizes before | Handle after panel | Moved by | Sizes after |
| --- | --- | --- | --- | --- |
| drag | 300, 300, 300 | 1 | -100 | 200, 400, 300 |
| drag to the minimum | 300, 300, 300 | 1 | -200 | 100, 500, 300 |
| drag past it, nearer to the minimum | 300, 300, 300 | 1 | -249 | 100, 500, 300 |
| drag past it, nearer to collapsed | 300, 300, 300 | 1 | -251 | 0 (collapsed), 600, 300 |
| drag that pushes the next panel | 300, 300, 300 | 1 | 250 | 550, 100, 250 |
| drag past every minimum | 300, 300, 300 | 1 | 900 | 700, 100, 100 |
| drag the second handle, which never collapses the first panel | 300, 300, 300 | 2 | -900 | 100, 100, 700 |
| drag open, nearer to collapsed | 0 (collapsed), 600, 300 | 1 | 49 | 0 (collapsed), 600, 300 |
| drag open, nearer to the minimum | 0 (collapsed), 600, 300 | 1 | 51 | 100, 500, 300 |
| arrow key at the minimum | 100, 800 | 1 | -45 | 0 (collapsed), 900 |
| arrow key while collapsed | 0 (collapsed), 600, 300 | 1 | 45 | 100, 500, 300 |
| drag to a maximum of 350 | 300, 600 | 1 | 200 | 350, 550 |

## When the group changes size

| Sizes | In 1000 | In 500 |
| --- | --- | --- |
| 25%, 75% | 250, 750 | 125, 375 |
| 200px, 100% | 200, 800 | 200, 300 |
| 200px, 50%, 50% | 200, 400, 400 | 200, 150, 150 |

The browser then applies each minimum and maximum. A px panel gets smaller only if the others are at their minimum, and larger only if they cannot fill the group.
