<!-- Written by tests/popup-rules.spec.ts. Run `pnpm rules` instead of editing. -->

# Hover card

It opens and closes as in [open-delay.md](open-delay.md), and cards are never in a group. Besides that:

| Event | When | Result |
| --- | --- | --- |
| `trigger:pointerdown` | A mouse, pen or finger goes down on the trigger. | nothing changes |
| `trigger:click` | The trigger is clicked, also with the keyboard or a screen reader. | closes at once |
| `selection:made` | Text that starts in the card is selected. | opens, or stays open |
| `selection:cleared-in-use` | That text is no longer selected, and the pointer or visible focus is on the card or its trigger. | nothing changes |
| `selection:cleared-unused` | That text is no longer selected, and neither is there. | closes at once |
| `focus:returned` | The card closed with focus in it, and focus went back to the trigger. | closes at once |

After the pointer and focus have left:

| | It closes |
| --- | --- |
| No text in the card is selected | after `closeDelay` |
| Text in the card is selected | never by itself |

Escape and a click on the trigger close it also while text is selected.
