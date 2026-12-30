<!-- Written by tests/menu.rules.spec.ts. Run `pnpm rules` instead of editing. -->

# Menu

Only one submenu can be open per level, so the open ones are always one path from the first menu.

Focus is on the highlighted item. When nothing is highlighted, it is on the item that opened the innermost submenu, or on the first menu itself.

## Transitions

"File" is an item that opens a submenu, and "Share" is one inside it.

| State | Signal | Next state |
| --- | --- | --- |
| closed | open | first menu, on nothing |
| first menu, on nothing | highlight "Edit" in the first menu | first menu, on "Edit" |
| first menu, on nothing | unhighlight in the first menu | first menu, on nothing |
| first menu, on nothing | closesub | stays |
| first menu, on nothing | escape, `one-level` | closed |
| first menu, on nothing | escape, `all-levels` | closed |
| first menu, on nothing | close | closed |
| first menu, on "File" | highlight "Edit" in the first menu | first menu, on "Edit" |
| first menu, on "File" | unhighlight in the first menu | first menu, on nothing |
| first menu, on "File" | opensub | first menu › File submenu, on nothing |
| first menu, on "File" | closesub | stays |
| first menu, on "File" | escape, `one-level` | closed |
| first menu, on "File" | escape, `all-levels` | closed |
| first menu, on "File" | select, then `close` | closed |
| first menu, on "File" | select, then `stay` | stays |
| first menu, on "File" | close | closed |
| first menu › File submenu, on nothing | highlight "Edit" in the first menu | first menu, on "Edit" |
| first menu › File submenu, on nothing | unhighlight in the first menu | first menu, on nothing |
| first menu › File submenu, on nothing | closesub | first menu, on "File" |
| first menu › File submenu, on nothing | escape, `one-level` | first menu, on "File" |
| first menu › File submenu, on nothing | escape, `all-levels` | closed |
| first menu › File submenu, on nothing | close | closed |
| first menu › File submenu, on "Share" | highlight "Edit" in the first menu | first menu, on "Edit" |
| first menu › File submenu, on "Share" | unhighlight in the first menu | first menu, on nothing |
| first menu › File submenu, on "Share" | opensub | first menu › File submenu › Share submenu, on nothing |
| first menu › File submenu, on "Share" | closesub | first menu, on "File" |
| first menu › File submenu, on "Share" | escape, `one-level` | first menu, on "File" |
| first menu › File submenu, on "Share" | escape, `all-levels` | closed |
| first menu › File submenu, on "Share" | select, then `close` | closed |
| first menu › File submenu, on "Share" | select, then `stay` | stays |
| first menu › File submenu, on "Share" | close | closed |

A signal that is not listed for a state is ignored in it.

## Where focus goes when the menu closes

Escape and choosing an item give focus back to the opener. Otherwise it depends on the cause:

| Cause | When | Focus |
| --- | --- | --- |
| `user:trigger` | The trigger was clicked while the menu was open. | back to the opener |
| `user:outside` | Something outside the menu was clicked or tapped. | back to the opener |
| `user:tab` | Tab was pressed. The browser then moves on from the opener. | back to the opener |
| `browser:focus-left` | Focus moved out, such as when a dialog opened. It stays where it went. | stays |
| `layers:closed` | The shared stack closed it: for Escape in the first menu, or along with the dialog around it. | back to the opener |
| `app:close` | The app closed it. | back to the opener |
| `app:switch` | The app opens another menu instead, as in a menubar. That menu takes focus. | stays |
| `app:removed` | The app removed the menu. | back to the opener |

## What the app chooses

Menus on the web differ here, so `MenuChoices` has no defaults.

| Choice | Options |
| --- | --- |
| `escape` | `one-level`, `all-levels`: what one Escape closes from inside a submenu |
| `ends` | `wrap`, `stop`: arrow keys past the first or last item |
| `disabledItems` | `skip`, `reach`: arrow keys at a disabled item |
| `tab` | `close`, `ignore` |
| `outsideClick` | `close-only`, `close-and-click`: whether the click also reaches what is under it |
| `select` | `close`, `stay`: after an item, a checkbox item and a radio item |
