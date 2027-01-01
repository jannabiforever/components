<!-- Written by packages/ui/tests/native-fields-rules.spec.ts, which says how to update it. -->

# Input, NumberInput, FileInput, Textarea and NativeSelect

These are the browser's own elements, so it handles typing, choosing, the form and validation. Each cell is the `value` that the app has, or `files` for FileInput. Some depend on whether the field was in the HTML from the server or added later in the browser.

|  | Given | At the start | After a change | After emptying it | After a form reset |
| --- | --- | --- | --- | --- | --- |
| Input | - | `undefined` | `"typed"` | `""` | `""` |
| Input | `value="first"` | `"first"` | `"typed"` | `""` | `"first"`, or `""` if added in the browser |
| Input | `defaultValue="default"` | `"default"` | `"typed"` | `""` | `"default"` |
| Input | `value="first" defaultValue="default"` | `"first"` | `"typed"` | `""` | `"default"` |
| Textarea | - | `undefined` | `"typed"` | `""` | `""` |
| Textarea | `value="first"` | `"first"` | `"typed"` | `""` | `""` |
| Textarea | `defaultValue="default"` | `"default"` | `"typed"` | `""` | `"default"` |
| Textarea | `value="first" defaultValue="default"` | `"first"` | `"typed"` | `""` | `"default"` |
| NumberInput | - | `undefined` | `7` | `null` | `null` |
| NumberInput | `value=1` | `1` | `7` | `null` | `1`, or `null` if added in the browser |
| NumberInput | `defaultValue=5` | `5` | `7` | `null` | `5` |
| NumberInput | `value=1 defaultValue=5` | `1` | `7` | `null` | `5` |
| NativeSelect | - | `undefined` | `"other"` | - | `undefined` |
| NativeSelect | `value="first"` | `"first"` | `"other"` | - | `"first"` |
| FileInput | - | `[]`, or `undefined` if added in the browser | `["tokens.css"]` | `[]` | `[]` |

- A reset goes back to `defaultValue`. Without it, the browser goes back to what is in the HTML, which has the first `value` of an Input or NumberInput only if the server wrote it. So pass `defaultValue` to any field that a form can reset.
- NativeSelect has no `defaultValue`. It always goes back to the `value` that it started with.
- `undefined` is a field that nobody has used. An emptied one has `""`, or `null` for a number.
- A user cannot empty a NativeSelect, as its placeholder cannot be chosen.
- `onvaluechange` of NativeSelect runs when the user chooses. A reset, or the app setting `value`, does not run it. The others have the browser's own `oninput` and `onchange`.
