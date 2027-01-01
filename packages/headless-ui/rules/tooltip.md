<!-- Written by tests/popup-rules.spec.ts. Run `pnpm rules` instead of editing. -->

# Tooltip

It opens and closes as in [open-delay.md](open-delay.md). Besides that:

| Event | When | Result |
| --- | --- | --- |
| `trigger:pointerdown` | A mouse, pen or finger goes down on the trigger. | closes at once |
| `trigger:click` | The trigger is clicked, also with Enter, Space or a screen reader, which make no pointerdown. | closes at once |

After closing this way, a pointer or focus that is still there does not open it again. It has to leave and come back.
