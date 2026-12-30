<!-- Written by tests/copy-rules.spec.ts. Run `pnpm rules` instead of editing. -->

# Copy rules

The state after each signal. A dash means that the signal does nothing.

| State | `app:copy` | `browser:written` | `browser:not-written` | `copy:shown` |
| --- | --- | --- | --- | --- |
| idle | writing | - | - | - |
| writing | writing | copied | failed | - |
| copied | writing | - | - | idle |
| failed | writing | - | - | idle |

Copying again while `writing` starts over: the answer to the earlier write is ignored.

## Signals

| Signal | When |
| --- | --- |
| `app:copy` | The app called `copy(text)`. |
| `browser:written` | The text is in the clipboard. |
| `browser:not-written` | It is not, for one of the causes below. |
| `copy:shown` | The result was shown for `showFor` milliseconds. |

## Why a copy fails

| Cause | When |
| --- | --- |
| `browser:no-clipboard` | The page has no `navigator.clipboard`, as on plain http. |
| `browser:refused` | The page was not focused, or lacks the permission. |
