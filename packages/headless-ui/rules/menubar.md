<!-- Written by tests/menubar.rules.spec.ts. Run `pnpm rules` instead of editing. -->

# Menubar

One menu is open at most. What happens inside it is in [menu.md](menu.md), and moving between the triggers while all are closed is in [roving.md](roving.md).

## Transitions

"File" and "Edit" are two menus of the bar.

| State | Signal | Next state |
| --- | --- | --- |
| all closed | press File with a pointer | File open, on nothing |
| all closed | press File with a key | File open, on its first item |
| all closed | press Edit with a pointer | Edit open, on nothing |
| all closed | press Edit with a key | Edit open, on its first item |
| all closed | arrow down on Edit | Edit open, on its first item |
| all closed | arrow up on Edit | Edit open, on its last item |
| File open | press File with a pointer | all closed |
| File open | press File with a key | all closed |
| File open | press Edit with a pointer | Edit open, on nothing |
| File open | press Edit with a key | Edit open, on its first item |
| File open | arrow down on Edit | Edit open, on its first item |
| File open | arrow up on Edit | Edit open, on its last item |
| File open | hover File | stays |
| File open | hover Edit, `switch` | Edit open, on nothing |
| File open | hover Edit, `stay` | stays |
| File open | arrow key out of the menu, towards Edit | Edit open, on its first item |
| File open | File closed by its own rules | all closed |
| File open | late news that Edit closed | stays |

A signal that is not listed for a state is ignored in it. So hovering opens nothing until a menu is open, and a disabled menu takes no signals at all.

When one menu replaces another, focus goes to the new trigger and then into its menu.

## What the browser and the menu decide

| What happens | Signal here |
| --- | --- |
| Click, Enter, Space or a screen reader's click on a trigger | press |
| A touch moving over a trigger | none |
| Pressing the trigger of another menu | press, not a click outside |
| Right on an item without a submenu, or left in the first menu | towards the next or previous menu |
| Escape, Tab, choosing an item, a click outside, focus leaving | closed by its own rules |

Left and right swap in a right-to-left page.

## What the app chooses

`MenubarChoices` has no defaults.

| Choice | Options |
| --- | --- |
| `ends` | `wrap`, `stop`: arrow keys past the first or last menu |
| `disabledMenus` | `skip`, `reach`: arrow keys at a disabled menu while all are closed. While one is open it is always passed over |
| `hover` | `switch`, `stay`: the pointer over another trigger while a menu is open |
| `menus` | The choices of [each menu](menu.md) |
