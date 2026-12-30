<!-- Written by tests/navigation-menu.rules.spec.ts. Run `pnpm rules` instead of editing. -->

# Navigation menu

Each panel opens and closes as in [open-delay.md](open-delay.md), and all panels of a menu are one group. So moving the pointer to another trigger while a panel is open switches at once. Different from there: focus on a trigger opens nothing.

## A click on a trigger

| Its panel | The click |
| --- | --- |
| Closed, or waiting to open | opens it |
| Open, and no click did it | keeps it |
| Open, and a click, the keyboard or the app did it | closes it |

Enter and Space make a click. After `keep`, the panel counts as opened by a click.

## Keys

On a trigger, or on a link beside the triggers:

| Key | Left to right | Right to left |
| --- | --- | --- |
| ArrowRight | Goes to the next one | Goes to the previous one |
| ArrowLeft | Goes to the previous one | Goes to the next one |
| Home | Goes to the first one | Goes to the first one |
| End | Goes to the last one | Goes to the last one |
| ArrowDown | Opens the panel if needed, and goes to its first link | Opens the panel if needed, and goes to its first link |

On a link in a panel:

| Key | Left to right | Right to left |
| --- | --- | --- |
| ArrowDown | Goes to the next one | Goes to the next one |
| ArrowUp | Goes to the previous one | Goes to the previous one |
| Home | Goes to the first one | Goes to the first one |
| End | Goes to the last one | Goes to the last one |

What the next key does on the last of three, by `ends`:

| `ends` | |
| --- | --- |
| `wrap` | Goes to number 1 |
| `stop` | Stays |

Tab goes to every trigger and link in turn, and from a trigger into its open panel.

## What closes a panel

| What happens | It closes |
| --- | --- |
| Escape | Always |
| Another panel of the menu opens | Always |
| Focus leaves the trigger and the panel, other than by a click | Always |
| The pointer leaves the trigger and the panel | With `opens.on: hover`, after `closeDelay`, unless visible focus is in the panel |
| A click outside | With `outsideClick: close` |
| A click on a link in it, without Ctrl, Command or Shift | With `linkClick: close` |

Focus that was in the panel goes to its trigger.
