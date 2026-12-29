# @jannabiforever/headless-ui

Everything a component needs except how it looks. This package is for behaviour, state, keyboard and focus handling, accessibility, and the types that hold them together. It ships no CSS, class names, colours, sizes or icons.

`@jannabiforever/ui` adds the visual side on top. If something would still be needed after a complete redesign, it belongs here. If it would change with the design, it belongs in `ui`.

## Available now

### `press`

Reports presses from a mouse, pen, touch, keyboard or assistive technology in one way.

```svelte
<script lang="ts">
	import { press } from '@jannabiforever/headless-ui';

	let saving = $state(false);
</script>

<button {@attach press(() => ({ disabled: saving, onpress: (press) => console.log(press.input) }))}>
	Save
</button>
```

- `onpressstart` runs when the element is held down.
- `onpressend` runs exactly once after each start. `completed` is `false` if the press was abandoned, for example by releasing off the element or scrolling.
- `onpress` runs after a completed press. This is the one to act on.
- `onpresschange` runs with `true` or `false` when the element should start or stop looking pressed. It includes moving off the element and back while holding.

Checking `press.input` narrows `press.event`, so `'keyboard'` gives a `KeyboardEvent`.

`press` adds no role, focus or `disabled` attribute. Use a native `<button>` where you can.

### Action types

`ActionProps`, `Press`, `PressStart` and `PressEnd` type these handlers in your own components. `HoverStart` and `HoverEnd` are types only: nothing reports hover yet.

## In scope, not built yet

- Hover behaviour
- Components such as Button, Dialog and Select, without styles
- Focus management and accessibility for those components

## Development

```sh
pnpm dev                                # try press in a browser
pnpm check                              # types, including the type tests in *.test-d.ts
pnpm exec playwright install chromium   # once, before the first test run
pnpm test                               # behaviour in a real browser
```
