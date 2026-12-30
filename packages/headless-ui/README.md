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

<button
	disabled={saving}
	{@attach press(() => ({ disabled: saving, onpress: (press) => console.log(press.input) }))}
>
	Save
</button>
```

- `onpressstart` runs when the element is held down.
- `onpressend` runs exactly once after each start. `completed` is `false` if the press was abandoned, for example by releasing off the element or scrolling.
- `onpress` runs once for each click the browser makes on the element. This is the one to act on.
- `onpresschange` runs with `true` or `false` when the element should start or stop looking pressed. It includes moving off the element and back while holding.

`onpress` follows the browser's click, so native behaviour and `press` agree:

- `press.event.preventDefault()` stops a submit, a link or a checkbox.
- `stopPropagation()` on a child's click keeps it from pressing the parent.
- A native `disabled`, or a disabled `<fieldset>`, stops presses too.
- A popover or dialog opened from `onpress` stays open.
- Enter presses on the way down and Space on the way up. Holding Enter presses once, where a plain button would click repeatedly.

On an element that is not a native control, Enter and Space make a click. After a touch that the browser gives no click, such as a long hold, `press` makes it.

In `onpressstart`, checking `input` narrows `event`, so `'keyboard'` gives a `KeyboardEvent`.

`press` adds no role, focus or `disabled` attribute, so its `disabled` option only stops presses. Set the native `disabled` as well to stop a submit. Use a native `<button>` where you can. Needs Svelte 5.32.2 or later.

[RULES.md](RULES.md) shows every transition, and which steps the browser takes on its own.

### `hover`

Reports a mouse or pen on an element, with `onhoverstart` and `onhoverend`. Every start gets exactly one end, also when the element is disabled or removed.

```svelte
<button {@attach hover(() => ({ onhoverstart: open, onhoverend: close }))}>Save</button>
```

- Touch never hovers, also where iOS repeats a tap as a mouse. Never make hover the only way to reach something.
- Like `:hover`, it includes children and works on a natively disabled button. Use its own `disabled` option to stop it.

### `focus`

Reports focus on an element, and whether it should be visible.

```svelte
<button {@attach focus(() => ({ onfocusvisiblestart: open, onfocusvisibleend: close }))}>Save</button>
```

- `onfocusstart` and `onfocusend` always come in pairs. Firefox and Safari send no `blur` when a focused element is removed, and `focus` covers that.
- `onfocusvisiblestart` and `onfocusvisibleend` come in pairs between those two, when the browser shows the focus.
- Visibility is the browser's own `:focus-visible`, so it agrees with your CSS. Browsers differ in a few cases, which [RULES.md](RULES.md) lists.
- Focus on a child does not count.

### Action types

`ActionProps` types all of these handlers in your own components. Each action has its own type too, such as `Press`, `HoverStart` and `FocusEnd`.

## In scope, not built yet

- Components such as Button, Dialog and Select, without styles
- Focus inside a group, focus management and accessibility for those components

## Not verified yet

The tests run in Chromium, Firefox and WebKit through Playwright. Safari itself, real phones and real screen readers are untested. The iOS tap that repeats as a mouse, and a pen, are tested with made-up events only. iOS can also select text during a long press, which needs `user-select: none` in your styles.

## Development

```sh
pnpm dev                                # try them in a browser, also at /hover-focus
pnpm check                              # types, including the type tests in *.test-d.ts
pnpm exec playwright install            # once, before the first test run
pnpm test                               # behaviour in Chromium, Firefox and WebKit
pnpm test --project=chromium            # one browser
pnpm rules                              # rewrite RULES.md after changing a rule
```
