<!-- Written by packages/ui/tests/native-fields-rules.spec.ts, which says how to update it. -->

# Input, NumberInput, FileInput, Textarea and NativeSelect

These are the browser's own elements, so it handles typing, choosing, the form and validation. Each cell is the `value` that the app has, or `files` for FileInput. All but the start of a FileInput are the same for a field in the HTML from the server and one added later in the browser.

|  | Given | At the start | After a change | After emptying it | After a form reset |
| --- | --- | --- | --- | --- | --- |
| Input | - | `undefined` | `"typed"` | `""` | `""` |
| Input | `value="first"` | `"first"` | `"typed"` | `""` | `"first"` |
| Input | `defaultValue="default"` | `"default"` | `"typed"` | `""` | `"default"` |
| Input | `value="first" defaultValue="default"` | `"first"` | `"typed"` | `""` | `"default"` |
| Textarea | - | `undefined` | `"typed"` | `""` | `""` |
| Textarea | `value="first"` | `"first"` | `"typed"` | `""` | `"first"` |
| Textarea | `defaultValue="default"` | `"default"` | `"typed"` | `""` | `"default"` |
| Textarea | `value="first" defaultValue="default"` | `"first"` | `"typed"` | `""` | `"default"` |
| NumberInput | - | `undefined` | `7` | `null` | `null` |
| NumberInput | `value=1` | `1` | `7` | `null` | `1` |
| NumberInput | `defaultValue=5` | `5` | `7` | `null` | `5` |
| NumberInput | `value=1 defaultValue=5` | `1` | `7` | `null` | `5` |
| NativeSelect | - | `undefined` | `"other"` | - | `undefined` |
| NativeSelect | `value="first"` | `"first"` | `"other"` | - | `"first"` |
| FileInput | - | `[]`, or `undefined` if added in the browser | `["tokens.css"]` | `[]` | `[]` |

- A reset goes back to `defaultValue`, or else to the `value` that the field started with. The browser alone would go back to what is in the HTML, which depends on whether the server wrote it.
- NativeSelect has no `defaultValue`, so it always goes back to the `value` that it started with.
- `undefined` is a field that nobody has used. An emptied one has `""`, or `null` for a number.
- A user cannot empty a NativeSelect, as its placeholder cannot be chosen.
- `onvaluechange` of NativeSelect runs when the user chooses. A reset, or the app setting `value`, does not run it. The others have the browser's own `oninput` and `onchange`.
