<!-- Written by tests/toggle-group.rules.spec.ts. Run `pnpm rules` instead of editing. -->

# Toggle group

What is on after a press, when A was on before. A press is a click, a touch, Enter or Space.

| Made with | Items on | Press B, which is off | Press A, which is on |
| --- | --- | --- | --- |
| `useOne` | exactly one | B | A |
| `useOptional` | one or none | B | none |
| `useMany` | any number | A, B | none |

A press on a disabled item does nothing. Moving with the arrow keys turns nothing on or off.

Keys move as in [roving.md](roving.md), where `orientation` is the `axis`, and `entry` is always `last-focused`: Tab returns to the item that last had focus. Before any had it, Tab enters at the first item that is on, or else at the first item.
