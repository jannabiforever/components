<!-- Written by tests/date-picker-rules.spec.ts. Run `pnpm rules` instead of editing. -->

# Date picker rules

## Picking

| Picked | Value | Popover with `afterPick: 'close'` | Popover with `afterPick: 'stay'` |
| --- | --- | --- | --- |
| a day, in a picker for one day | changes | closes | stays open |
| the first day of a range | keeps the old one | stays open | stays open |
| the second day of a range | changes | closes | stays open |

- Closing the popover after the first day of a range forgets that day.
- A click outside closes the popover. Escape follows the `escape` rules of `Dialog.Provider`.
- On opening, focus goes to the selected day, or else today, or the first day. On closing it goes back.
- Resetting the form puts the first value back.

## Typing

Examples in `en-US`, with `min` 2026-12-01, `max` 2027-12-31 and 2026-12-25 unavailable.

| Text | Entry | Value |
| --- | --- | --- |
| nothing | empty | - |
| `2026-12-30` | valid | 2026-12-30 |
| `20261230` | valid | 2026-12-30 |
| `December 30, 2026` | valid | 2026-12-30 |
| `30 dec 2026` | valid | 2026-12-30 |
| `12/30/2026` | valid | 2026-12-30 |
| `12/30/26` | unreadable | - |
| `December 30` | unreadable | - |
| `2026-02-30` | unreadable | - |
| `tomorrow` | unreadable | - |
| `2026-11-30` | before-min | - |
| `2028-01-01` | after-max | - |
| `2026-12-25` | unavailable | - |

- Numbers follow the locale: `2/1/2026` is 2026-02-01 in `en-US` and 2026-01-02 in `en-GB`. A year in front always means year, month, day.
- A year needs four digits, because `26` could be 1926.
- The value changes with every key. A wrong text has no value, and is only marked after leaving the field.
- Leaving the field writes a valid day out in full. A wrong text stays, so that it can be corrected.
- The browser does not submit a form with a wrong text in it, and shows its message.
- Arrow down in the field opens the calendar.
