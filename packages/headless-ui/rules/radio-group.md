<!-- Written by packages/ui/tests/radio-group-rules.spec.ts, which says how to update it. -->

# Radio group

These are real `<input type="radio">` elements, so the browser handles the keys. The tables show what it did with four radios, A to D, where C is disabled. "-" means nothing changed.

| Key | A chosen | B chosen | D chosen | nothing chosen, focus on A |
| --- | --- | --- | --- | --- |
| `ArrowDown` | chooses B | chooses D | chooses A | chooses B |
| `ArrowRight` | chooses B | chooses D | chooses A | chooses B |
| `ArrowUp` | chooses D | chooses A | chooses B | chooses D |
| `ArrowLeft` | chooses D | chooses A | chooses B | chooses D |
| `Space` | - | - | - | chooses A |
| `Home` | - | - | - | - |
| `End` | - | - | - | - |

An arrow key always chooses as it moves. It skips disabled radios and goes round at both ends. There is no way to move without choosing.

In right-to-left text, with B chosen:

| Key | Result |
| --- | --- |
| `ArrowRight` | chooses A |
| `ArrowLeft` | chooses D |

## What changes the choice

| What happens | `value` | `onchange` |
| --- | --- | --- |
| The user clicks a radio or its label, or uses a key above | that option | runs |
| The user chose before the code loaded | that option | runs once it loads |
| The app sets `value` | what was set | - |
| The form is reset | the initial option, or `undefined` | - |
| The chosen radio is removed | unchanged | - |

A user can never go back to nothing chosen. So `value` includes `undefined` only for a group made without an initial option.
