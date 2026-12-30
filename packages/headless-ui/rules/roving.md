<!-- Written by tests/roving.rules.spec.ts. Run `pnpm rules` instead of editing. -->

# Moving in a group

Used by every component whose items are reached with arrow keys. The code is in `src/lib/roving`.

## What each key does

| `axis` | Direction | next | previous | first | last |
| --- | --- | --- | --- | --- | --- |
| `horizontal` | ltr | ArrowRight | ArrowLeft | Home | End |
| `horizontal` | rtl | ArrowLeft | ArrowRight | Home | End |
| `vertical` | ltr | ArrowDown | ArrowUp | Home | End |
| `vertical` | rtl | ArrowDown | ArrowUp | Home | End |
| `both` | ltr | ArrowRight, ArrowDown | ArrowLeft, ArrowUp | Home | End |
| `both` | rtl | ArrowLeft, ArrowDown | ArrowRight, ArrowUp | Home | End |

Any other key is left to the browser, and so is a key held with Shift, Ctrl, Alt or Command.

## Where a move goes

The items are A, B (disabled), C and D (disabled).

| `ends` | `disabledItems` | From | next | previous | first | last |
| --- | --- | --- | --- | --- | --- | --- |
| `wrap` | `skip` | A | C | C | A | C |
| `wrap` | `skip` | C | A | A | A | C |
| `wrap` | `reach` | A | B | D | A | D |
| `wrap` | `reach` | C | D | B | A | D |
| `stop` | `skip` | A | C | stays | A | C |
| `stop` | `skip` | C | stays | A | A | C |
| `stop` | `reach` | A | B | stays | A | D |
| `stop` | `reach` | C | D | B | A | D |

Hidden and natively `disabled` items cannot take focus, so they are always passed over.

## Where Tab stops

Tab stops at one item only. The same items as above, where C is current:

| Situation | Tab stops at |
| --- | --- |
| Focus is on A | A |
| Focus left A, `entry` is `last-focused` | A |
| Focus left A, `entry` is `current` | C |
| Nothing is current | A |
| The first item is disabled and nothing is current | A |
