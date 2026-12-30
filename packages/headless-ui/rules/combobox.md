<!-- Written by tests/combobox-rules.spec.ts. Run `pnpm rules` instead of editing. -->

# Combobox rules

Focus stays in the text field. Moving between options is in [the list rules](list.md).

- `closed`: no list
- `browsing`: the list is open with every option
- `searching`: the list is open with the options that match the text

## Signals

| Signal | Made by |
| --- | --- |
| open | Click on the field or its arrow, ArrowDown, ArrowUp, Alt+ArrowDown |
| type text | Any change that leaves text |
| delete all text | Any change that leaves nothing |
| choose | Enter on the active option, click on an option |
| clear | The clear button |
| backspace | Backspace in an empty field |
| close | Escape, a click outside, focus going elsewhere, Alt+ArrowUp, click on the arrow |

## One option, shown in the field

| Signal | closed | browsing | searching | Value |
| --- | --- | --- | --- | --- |
| open | browsing | - | - | stays |
| type text | searching | searching | searching | stays |
| delete all text | searching | searching | searching | cleared |
| choose | - | closed | closed | the option is chosen |
| clear | closed | browsing | browsing | cleared |
| backspace | - | - | - | stays |
| close | - | closed | closed | stays |

## One option, shown outside the field

| Signal | closed | browsing | searching | Value |
| --- | --- | --- | --- | --- |
| open | browsing | - | - | stays |
| type text | searching | searching | searching | stays |
| delete all text | searching | searching | searching | stays |
| choose | - | closed | closed | the option is chosen |
| clear | closed | browsing | browsing | cleared |
| backspace | - | - | - | stays |
| close | - | closed | closed | stays |

## Many options

| Signal | closed | browsing | searching | Value |
| --- | --- | --- | --- | --- |
| open | browsing | - | - | stays |
| type text | searching | searching | searching | stays |
| delete all text | searching | searching | searching | stays |
| choose | - | browsing | browsing | the option is chosen |
| clear | closed | browsing | browsing | cleared |
| backspace | closed | browsing | searching | the last one is removed |
| close | - | closed | closed | stays |

`-` means that nothing happens, to the value either.

## What the field shows

With Banana chosen, and `ap` typed when searching. This is worked out and never stored, so text that was not chosen is gone once the list closes.

| The field is for | closed | browsing | searching |
| --- | --- | --- | --- |
| the value | Banana | Banana | ap |
| the search | (empty) | (empty) | ap |

## Which option is active

Opening makes the chosen option active. Without one, ArrowDown takes the first, ArrowUp the last, and a click none. After typing:

| `highlight` | Text typed | All text deleted |
| --- | --- | --- |
| first | first | none |
| none | none | none |

## Enter

| State | With an active option | Without one |
| --- | --- | --- |
| closed | browser | browser |
| browsing | choose | nothing |
| searching | choose | nothing |

`browser` means that Enter submits the form, as in any text field. With the list open it never does, so a search without a match does not send the old value.

## What matches

| Label | Text | Matches |
| --- | --- | --- |
| Apple | `APP` | yes |
| Apple | ` ple ` | yes |
| Éclair | `ecl` | yes |
| 한국 | `ㅎ` | yes |
| 한국 | `하` | yes |
| 한국 | `국` | yes |
| 한국 | `학` | no |
| Apple | `ape` | no |

## What we decide instead of the browser

- Clicking a field that shows a value selects its text, so that typing replaces it.
- Tab leaves without choosing. The list and the small buttons are not Tab stops, except the clear button.
- Switching to another window keeps the list open.
- Escape goes through the Escape rules of the `Dialog.Provider`, like any popover.
- Autofill, capitals and spell checking are off.
- Enter, arrows and Backspace belong to the input method while Korean or Japanese is being composed.
- Holding Enter chooses once.
