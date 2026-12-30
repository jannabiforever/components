<!-- Written by tests/tabs.rules.spec.ts. Run `pnpm rules` instead of editing. -->

# Tabs

What selects a tab, for each `activation`. A disabled tab is never selected by any of these.

| What happens | `automatic` | `manual` |
| --- | --- | --- |
| A click, a touch, Enter or Space | selects | selects |
| An arrow key, Home or End reaches the tab | selects |  |
| Focus arrives another way, such as Tab or `focus()` |  |  |

Keys move as in [roving.md](roving.md), where `orientation` is the `axis`, `disabledTabs` is `disabledItems`, and `entry` is always `current`: Tab enters at the selected tab.

If the selected tab is removed, no other is selected in its place. The app decides that by setting `value`.
