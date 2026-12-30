<!-- Written by tests/select-rules.spec.ts. Run `pnpm rules` instead of editing. -->

# Select rules

Focus stays on the button the whole time. The value changes only where the table says "chosen".

## Select

| State | Signal | From | Next state | Active option after | Value |
| --- | --- | --- | --- | --- | --- |
| closed | open | Enter, Space, ArrowDown, ArrowUp, Alt+ArrowDown, Alt+ArrowUp, press the button | open | the first chosen one, or else the first option |  |
| closed | openfirst | Home | open | the first option |  |
| closed | openlast | End | open | the last option |  |
| closed | letter | a letter | closed |  | the active option is chosen |
| open | move | the keys in list.md | open | as in list.md |  |
| open | letter | a letter | open | as in list.md |  |
| open | close | Escape, Alt+ArrowDown, Alt+ArrowUp, press the button | closed |  |  |
| open | leave | Tab, a press elsewhere, the window losing focus, being disabled or removed | closed |  |  |
| open | choose | Enter, Space, press an option | closed |  | the active option is chosen |

## MultiSelect

| State | Signal | From | Next state | Active option after | Value |
| --- | --- | --- | --- | --- | --- |
| closed | open | Enter, Space, ArrowDown, ArrowUp, Alt+ArrowDown, Alt+ArrowUp, press the button | open | the first chosen one, or else the first option |  |
| closed | openfirst | Home | open | the first option |  |
| closed | openlast | End | open | the last option |  |
| closed | letter | a letter | open | as in list.md |  |
| open | move | the keys in list.md | open | as in list.md |  |
| open | letter | a letter | open | as in list.md |  |
| open | close | Escape, Alt+ArrowDown, Alt+ArrowUp, press the button | closed |  |  |
| open | leave | Tab, a press elsewhere, the window losing focus, being disabled or removed | closed |  |  |
| open | choose | Enter, Space, press an option | open | as in list.md | the active option is chosen |

Space is a letter in the middle of a search. A disabled option is never active or chosen.

## What we decide instead of the browser

- Tab closes the list without choosing. Some native selects choose the active option then.
- Escape closes only the list, never the dialog around it.
- Holding Enter or Space acts once. A plain button would open and choose in turns.
- The popup is `popover="manual"`, so the browser never closes it, or anything else because of it.
- The button takes focus when pressed, which Safari does not do on its own.
