<!-- Written by tests/toggle.rules.spec.ts. Run `pnpm rules` instead of editing. -->

# Toggle

| Before | After a press | After a press while disabled |
| --- | --- | --- |
| off | on | off |
| on | off | on |

A press is a click, a touch, Enter or Space. [RULES.md](../RULES.md) shows what counts as one. Holding the button down, or letting go outside it, changes nothing.

`on` changes first, and `onpress` runs after it. With `bind:on={get, set}`, the change only happens if `set` makes it.
