<!-- Written by packages/ui/tests/switch-rules.spec.ts, which says how to update it. -->

# Switch

This is a real `<input type="checkbox" role="switch">`, and it follows the same rules as [Checkbox](checkbox.md), with two states instead of three. While on, the form sends it and `required` passes. While off, neither.

| `checked` given | `defaultChecked` given | Starts as | After a click or Space | Then after a form reset |
| --- | --- | --- | --- | --- |
| - | - | `false` | `true` | `false` |
| `false` | - | `false` | `true` | `false` |
| `true` | - | `true` | `false` | `true` |
| - | `false` | `false` | `true` | `false` |
| `false` | `false` | `false` | `true` | `false` |
| `true` | `false` | `false` | `true` | `false` |
| - | `true` | `true` | `false` | `true` |
| `false` | `true` | `true` | `false` | `true` |
| `true` | `true` | `true` | `false` | `true` |

A reset goes back to `defaultChecked`, or else to the state the switch started with.

## What changes the state

| What happens | `checked` | `oncheckedchange` |
| --- | --- | --- |
| The user clicks the switch or its label, or presses Space | the other one | runs |
| The user clicked before the code loaded | what the user chose | runs once it loads |
| The app sets `checked` | what was set | - |
| The form is reset | `defaultChecked`, or the first state | - |
