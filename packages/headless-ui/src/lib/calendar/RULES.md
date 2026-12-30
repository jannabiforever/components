<!-- Written by tests/calendar-rules.spec.ts. Run `pnpm rules` instead of editing. -->

# Calendar rules

## Range

```mermaid
stateDiagram-v2
    [*] --> empty
    empty --> started: pick
    empty --> started: pick blocked
    started --> complete: pick
    started --> started: pick blocked
    complete --> started: pick
    complete --> started: pick blocked
```

- `pick`: A day is picked.
- `pick:blocked`: A day is picked, and a disabled day lies between it and the start.

`pick:blocked` happens only with `acrossDisabled: 'restart'`. With `'allow'` the same pick is a `pick`.

| State | Signal | Next state | From | Picking 2026-01-05 | Picking 2026-01-20 |
| --- | --- | --- | --- | --- | --- |
| empty | pick | started | nothing | 2026-01-05 to ? | 2026-01-20 to ? |
| empty | pick:blocked | started | nothing | 2026-01-05 to ? | 2026-01-20 to ? |
| started | pick | complete | 2026-01-10 to ? | 2026-01-05 to 2026-01-10 | 2026-01-10 to 2026-01-20 |
| started | pick:blocked | started | 2026-01-10 to ? | 2026-01-05 to ? | 2026-01-20 to ? |
| complete | pick | started | 2026-01-10 to 2026-01-12 | 2026-01-05 to ? | 2026-01-20 to ? |
| complete | pick:blocked | started | 2026-01-10 to 2026-01-12 | 2026-01-05 to ? | 2026-01-20 to ? |

## Keyboard

Examples start at 2026-01-31, a Saturday, in weeks that start on Sunday.

| Key | Move | Goes to |
| --- | --- | --- |
| ArrowLeft | previous day (next day in right-to-left text) | 2026-01-30 |
| ArrowRight | next day (previous day in right-to-left text) | 2026-02-01 |
| ArrowUp | previous week | 2026-01-24 |
| ArrowDown | next week | 2026-02-07 |
| Home | start of week | 2026-01-25 |
| End | end of week | 2026-01-31 |
| PageUp | previous month | 2025-12-31 |
| PageDown | next month | 2026-02-28 |
| Shift+PageUp | previous year | 2025-01-31 |
| Shift+PageDown | next year | 2027-01-31 |

- A move past `min` or `max` stops there. A disabled day can still be reached, but not picked.
- A move out of the months shown changes them, by as little as possible.
- Enter and Space pick the day, as `press` does everywhere. Keys with Ctrl, Alt or Command are left to the browser.
- Tab reaches one day: the last one used, or else the first selected one, today, or the first day.
