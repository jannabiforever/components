<!-- Written by packages/ui/tests/input-otp-rules.spec.ts, which says how to update it. -->

# Input OTP rules

A code of four, digits only. `_` is an empty slot and `[ ]` is what the next key replaces. There is never a gap between two characters.

## Edits

| Do | Before | After |
| --- | --- | --- |
| Type 9 | `[_] _ _ _` | `9 [_] _ _` |
| Type 9 | `[1] 2 _ _` | `9 [2] _ _` |
| Type 9 | `1 2 3 [4]` | `1 2 3 [9]` |
| Type 9 | `1 [2 3] 4` | `1 9 [4] _` |
| Type x | `[1] 2 _ _` | `[1] 2 _ _` |
| Backspace | `1 2 [_] _` | `1 [_] _ _` |
| Backspace | `1 2 [3] 4` | `1 [2] 4 _` |
| Backspace | `[1 2 3 4]` | `[_] _ _ _` |
| Delete | `1 [2] 3 4` | `1 [3] 4 _` |
| Paste 98 | `1 2 [_] _` | `1 2 9 [8]` |
| Paste 98 | `1 [2] 3 4` | `1 9 8 [4]` |
| Paste 98 | `[1 2 3 4]` | `9 8 [_] _` |
| Paste 9-8 7 | `[_] _ _ _` | `9 8 7 [_]` |
| Paste 98765 | `1 [2] _ _` | `9 8 7 [6]` |

## Moving

| Do | Before | After |
| --- | --- | --- |
| Focus, not by a click | `[_] _ _ _` | `[_] _ _ _` |
| Focus, not by a click | `[1] 2 _ _` | `1 2 [_] _` |
| Focus, not by a click | `[1] 2 3 4` | `[1 2 3 4]` |
| Click the first slot | `1 2 [_] _` | `[1] 2 _ _` |
| Click the last slot | `[1] 2 _ _` | `1 2 [_] _` |
| Left | `1 2 [_] _` | `1 [2] _ _` |
| Left | `[1] 2 _ _` | `[1] 2 _ _` |
| Left | `1 [2 3] 4` | `1 [2] 3 4` |
| Right | `1 [2] _ _` | `1 2 [_] _` |
| Right | `1 2 [_] _` | `1 2 [_] _` |
| Right | `[1 2] 3 4` | `1 2 [3] 4` |
| Shift Left | `1 2 [3] 4` | `1 [2 3] 4` |
| Shift Left | `1 2 [_] _` | `1 [2] _ _` |
| Shift Right | `1 [2] 3 4` | `1 [2 3] 4` |
| Shift Left, then Shift Right | `1 2 [3] 4` | `1 2 [3] 4` |

## What `allow` decides

| `allow` | `inputmode` | `pattern` | `aB3-４한` becomes |
| --- | --- | --- | --- |
| `digits` | `numeric` | `[0-9]{4}` | `34` |
| `letters` | `text` | `[a-zA-Z]{4}` | `aB` |
| `alphanumeric` | `text` | `[a-zA-Z0-9]{4}` | `aB34` |

## When `oncomplete` is called

| Change | `onvalue` | `oncomplete` |
| --- | --- | --- |
| Typing, pasting or autofill, code still short | yes | no |
| Typing, pasting or autofill, code now full | yes | yes |
| An edit that leaves the code the same | no | no |
| Form reset, or text the browser restored | yes | no |
| Your code sets `value` | no | no |
