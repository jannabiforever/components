<!-- Written by packages/ui/tests/checkbox-rules.spec.ts, which says how to update it. -->

# Checkbox

This is a real `<input type="checkbox">`, so the browser handles the mouse, Space, the form and `required`. The DOM keeps two flags, `checked` and `indeterminate`. Here one `checked` prop sets both.

| `checked` here | DOM `checked` | DOM `indeterminate` | Sent with the form | Passes `required` | After a click or Space | Then after a form reset |
| --- | --- | --- | --- | --- | --- | --- |
| `false` | `false` | `false` | no | no | `true` | `false` |
| `true` | `true` | `false` | yes | yes | `false` | `true` |
| `indeterminate` | `false` | `true` | no | no | `true` | `indeterminate` |

- A click on an indeterminate checkbox always checks it. A user can never make one indeterminate, so `oncheckedchange` only gives `true` or `false`.
- A form cannot tell indeterminate from unchecked. Neither is sent.
- A reset goes back to `defaultChecked`, or else to the state the checkbox started with. The browser alone would leave `indeterminate` as it was.

## What changes the state

| What happens | `checked` | `oncheckedchange` |
| --- | --- | --- |
| The user clicks the checkbox or its label, or presses Space | as in the table | runs |
| The user clicked before the code loaded | what the user chose | runs once it loads |
| The app sets `checked` | what was set | - |
| The form is reset | `defaultChecked`, or the first state | - |
