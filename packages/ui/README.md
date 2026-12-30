# @jannabiforever/ui

The visual side of the library. Behaviour, keyboard, focus and accessibility logic live in `@jannabiforever/headless-ui`.

## Use

Load the tokens once, then import each component from its own path.

```svelte
<script lang="ts">
	import '@jannabiforever/ui/tokens.css';
	import { Icon } from '@jannabiforever/ui/icon';
</script>

<Icon name="check" />
```

Colours follow the system theme. Set `data-theme="light"` or `data-theme="dark"` on any element to fix the theme inside it. The attribute paints nothing by itself, so give that element its own `background` and `color`.

To restyle, set any `--ui-*` token from [tokens.css](src/lib/tokens.css) in your own CSS.

## Add a component

One folder per component, in kebab-case. There is no shared index to edit: the folder name is the import path, and the demo page lists new routes by itself.

```
src/lib/button/Button.svelte       the component
src/lib/button/types.ts            its props
src/lib/button/index.ts            what users can import
src/lib/button/button.test-d.ts    type tests, if the types do real work
src/routes/button/+page.svelte     demo, also used by the tests
tests/button.spec.ts               browser tests
```

`headless-ui` works the same way: `src/lib/tabs/index.ts` there is `@jannabiforever/headless-ui/tabs`. `ui` reads its source directly, so nothing needs building first.

`visually-hidden` is the smallest complete example.

### Names

A name means the same thing in every component.

- Export parts with the component's name in front: `DialogContent`, not `Content`. A file has the name of its component.
- A function that makes or finds state for a component is `useDialog`, `useTabs`, `useCollapsible`. Its defaults, if exported, are `tabsDefaults`.
- `onchange` is always the browser's event. A callback that gets the new value is named after its prop: `value` has `onvaluechange`, `checked` has `oncheckedchange`, `open` has `onopenchange`.
- `checked` is a boolean, or `'indeterminate'` where a third state exists. A toggle button uses `on`, because "pressed" means held down.
- The usual size and look are `default`. Other sizes are `xs`, `sm` and `lg`.
- The name for screen readers is a `label` prop, and it is required when nothing visible gives one. Where visible text can name it, `aria-labelledby` is the alternative.
- Behaviour choices keep one name: `ends` (`wrap` or `stop`), `outsideClick`, `disabledItems`.

`headless-ui` follows the same names for props, callbacks and choices. Its overlays keep short part names, for `import * as Dialog`.

### Style

- Use scoped `<style>` with tokens. No Tailwind, and no raw colours.
- Name a variable private to one component `--_name`. `pnpm check` fails on any other name that is not in `tokens.css`.
- Show a variant as a data attribute, and select on it: `data-variant="outline"`, `.button[data-variant='outline']`.
- Hover on a filled surface: `color-mix(in oklab, var(--ui-primary) 90%, transparent)`.
- Focus: `outline: 2px solid var(--ui-ring); outline-offset: 2px` on `:focus-visible`.
- Disabled: `opacity: 0.5`.
- Use `--ui-duration*` for motion. They are zero when the user asks for reduced motion.

### Types

- Extend the matching type from `svelte/elements`, spread the rest onto the element, and merge `class` with `class={['button', className]}`.
- Write variants as a named union, such as `export type ButtonVariant = 'default' | 'outline'`.
- Write optional props as `size?: ButtonSize | undefined`, because `exactOptionalPropertyTypes` is on.
- When a prop changes the type of the others, make two components, as in `Select` and `MultiSelect`. A union of props loses the types of inline callbacks.
- Inside the package, import with a relative path ending in `.js`. Demos use `#lib/button/index.js`.

### Icons

`Icon` has a small shared set. For any other shape, pass SVG children to `IconFrame` in your own folder.

## Development

```sh
pnpm dev                       # demos in a browser
pnpm check                     # token names and types
pnpm exec playwright install   # once, before the first test run
pnpm test                      # Chromium, Firefox and WebKit
```
