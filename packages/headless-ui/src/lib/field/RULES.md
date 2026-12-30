<!-- Written by packages/ui/tests/field-rules.spec.ts, which says how to update it. -->

# Field rules

## What a control is given

Each column shows only what that one thing adds. "-" means nothing is added, because the browser already does it or ARIA does not allow it on that role.

| Control | Label | Title | Description | Invalid | Required | Disabled | In a disabled FieldSet |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `<input>`, `<select>`, `<textarea>` | - | `aria-labelledby="title"` | `aria-describedby="description"` | `aria-invalid` | `required` | `disabled` | - |
| `<button role="button">` | `aria-labelledby="label control"` | `aria-labelledby="title control"` | `aria-describedby="description"` | - | - | `disabled` | - |
| `<button role="checkbox">` | - | `aria-labelledby="title"` | `aria-describedby="description"` | `aria-invalid` | `aria-required` | `disabled` | - |
| `<button role="combobox">` | - | `aria-labelledby="title"` | `aria-describedby="description"` | `aria-invalid` | `aria-required` | `disabled` | - |
| `<button role="switch">` | - | `aria-labelledby="title"` | `aria-describedby="description"` | `aria-invalid` | `aria-required` | `disabled` | - |
| `<div role="checkbox">` | `aria-labelledby="label"` | `aria-labelledby="title"` | `aria-describedby="description"` | `aria-invalid` | `aria-required` | `aria-disabled` | `aria-disabled` |
| `<div role="combobox">` | `aria-labelledby="label"` | `aria-labelledby="title"` | `aria-describedby="description"` | `aria-invalid` | `aria-required` | `aria-disabled` | `aria-disabled` |
| `<div role="group">` | `aria-labelledby="label"` | `aria-labelledby="title"` | `aria-describedby="description"` | - | - | `aria-disabled` | `aria-disabled` |
| `<div role="listbox">` | `aria-labelledby="label"` | `aria-labelledby="title"` | `aria-describedby="description"` | `aria-invalid` | `aria-required` | `aria-disabled` | `aria-disabled` |
| `<div role="radiogroup">` | `aria-labelledby="label"` | `aria-labelledby="title"` | `aria-describedby="description"` | `aria-invalid` | `aria-required` | `aria-disabled` | `aria-disabled` |
| `<div role="slider">` | `aria-labelledby="label"` | `aria-labelledby="title"` | `aria-describedby="description"` | `aria-invalid` | - | `aria-disabled` | `aria-disabled` |
| `<div role="spinbutton">` | `aria-labelledby="label"` | `aria-labelledby="title"` | `aria-describedby="description"` | `aria-invalid` | `aria-required` | `aria-disabled` | `aria-disabled` |
| `<div role="switch">` | `aria-labelledby="label"` | `aria-labelledby="title"` | `aria-describedby="description"` | `aria-invalid` | `aria-required` | `aria-disabled` | `aria-disabled` |
| `<div role="textbox">` | `aria-labelledby="label"` | `aria-labelledby="title"` | `aria-describedby="description"` | `aria-invalid` | `aria-required` | `aria-disabled` | `aria-disabled` |

A label on an `<input>` or `<button>` is tied with `<label for>`, so nothing is added to the control. A plain button is named by its label and its own text, because the text is its value.

The control's own `aria-label`, `aria-labelledby` and `aria-invalid` win over the Field. Its own `aria-describedby` comes first and the Field's is added. It is disabled or required when either says so.

## What a click on the label does

| Control | `labelClick` | Result | Done by |
| --- | --- | --- | --- |
| `<input>`, `<select>`, `<textarea>` | not offered | focus, and toggles a checkbox or radio | browser |
| `<button>` | `activate` | click | browser |
| `<button>` | `focus` | focus only | Field, which stops the browser's click |
| other elements | `activate` | focus and click | Field |
| other elements | `focus` | focus only | Field |

Nothing happens if the control is disabled, if the label's own `onclick` calls `preventDefault()`, or if the click was on a link or control inside the label.

## What `invalid` means

| Value | `aria-invalid` | Messages |
| --- | --- | --- |
| `undefined`, `false` | no | - |
| `[]` | no | - |
| `[undefined]` | no | - |
| `true` | yes | - |
| `['Too short']` | yes | Too short |
| `[{ message: 'Too short' }]` | yes | Too short |
| `[{}]` | yes | - |
