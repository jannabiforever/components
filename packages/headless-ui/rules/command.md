<!-- Written by tests/command-rules.spec.ts. Run `pnpm rules` instead of editing. -->

# Command rules

Focus stays in the text field, and the list is always there. Moving between commands is in [the list rules](list.md).

## What matches

From best to worst: `start`, `word`, `inside`, `keyword`. Every word of the text has to be found, and the worst place counts.

| Label | Keyword | Text | Found at |
| --- | --- | --- | --- |
| Open calendar | date | `OPEN C` | start |
| Open calendar | date | `cal` | word |
| Open calendar | date | `cal op` | word |
| Open calendar | date | `end` | inside |
| Open calendar | date | `dat` | keyword |
| Open calendar | date | `open date` | keyword |
| Open calendar | date | `open file` | none |
| Open calendar | date | `ocal` | none |
| Éclair | - | `ecl` | start |
| 설정 열기 | - | `여` | word |
| 설정 열기 | - | `정` | inside |

## Order

Best match first. A group stays together and goes where its best command would. Equal matches keep the order of the app. Clock has the keyword `calendar`.

| Text | Shown |
| --- | --- |
| (empty) | Local files, Tools (Scale, Open calendar, Mail), Apps (Clock, Calculator) |
| `cal` | Apps (Calculator, Clock), Tools (Open calendar, Scale), Local files |
| `c` | Apps (Clock, Calculator), Tools (Open calendar, Scale), Local files |
| `x` | nothing |

## Which command is active

- The first one when the menu appears, and again whenever the text changes.
- When other commands come in, the active one stays active. If it is gone, the first one is.
- The one under the pointer, once the pointer moves.

## Enter

| Active command | Pressed | Held down |
| --- | --- | --- |
| yes | choose | nothing |
| none | nothing | nothing |

## Message

| Commands shown | All there | Still loading |
| --- | --- | --- |
| 0 | empty | loading |
| 3 | ready | loading |

While loading, the commands that are there can be used.

## What we decide instead of the browser

- Enter never submits a form around the menu.
- Choosing keeps the text and the focus. Clear the text in `onchoose` if you want.
- Pressing a command does not take focus from the text field.
- Autofill, capitals and spell checking are off.
- Enter and arrows belong to the input method while Korean or Japanese is being composed.
- Escape does nothing by itself. In a dialog, the Escape rules of the `Dialog.Provider` decide.
- No shortcut opens the menu until the app listens for one.
