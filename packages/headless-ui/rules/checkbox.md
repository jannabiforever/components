<!-- Written by packages/ui/tests/checkbox-rules.spec.ts, which says how to update it. -->

# Checkbox

This is a real `<input type="checkbox">`, so the browser handles the mouse, Space, the form and `required`. The DOM keeps two flags, `checked` and `indeterminate`. Here one state sets both.

| State | `checked` | `indeterminate` | Sent with the form | Passes `required` | After a click or Space | Then after a form reset |
| --- | --- | --- | --- | --- | --- | --- |
| `unchecked` | `false` | `false` | no | no | `checked` | `unchecked` |
| `checked` | `true` | `false` | yes | yes | `unchecked` | `checked` |
| `indeterminate` | `false` | `true` | no | no | `checked` | `indeterminate` |

- A click on an indeterminate checkbox always checks it. A user can never make one indeterminate, so `onchange` only gives `checked` or `unchecked`.
- A form cannot tell indeterminate from unchecked. Neither is sent.
- A reset goes back to `defaultState`, or else to the state the checkbox started with. The browser alone would leave `indeterminate` as it was.

## What changes the state

| What happens | `state` | `onchange` |
| --- | --- | --- |
| The user clicks the checkbox or its label, or presses Space | as in the table | runs |
| The user clicked before the code loaded | what the user chose | runs once it loads |
| The app sets `state` | what was set | - |
| The form is reset | `defaultState`, or the first state | - |
