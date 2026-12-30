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

### `Dialog`

Modal dialogs that open with typed data and give back a typed result. Put one provider at the root of the app:

```svelte
<!-- +layout.svelte -->
<script lang="ts">
	import * as Dialog from '@jannabiforever/headless-ui/dialog';

	let { children } = $props();

	// Read as `escape[below][above]`: when Escape closes `above`, does `below` stay or close too?
	const escape: Dialog.EscapeRules = {
		dialog: { dialog: 'stop', popover: 'stop' },
		popover: { dialog: 'stop', popover: 'stop' }
	};
</script>

<Dialog.Provider {escape}>{@render children()}</Dialog.Provider>
```

Then register a dialog in the component that uses it:

```svelte
<script lang="ts">
	import * as Dialog from '@jannabiforever/headless-ui/dialog';

	const remove = Dialog.use<{ name: string }, boolean>();

	async function ask() {
		const confirmed = await remove.open({ name: 'a.txt' }); // boolean | undefined
	}
</script>

<button onclick={ask}>Delete</button>

<Dialog.Content of={remove} class="card">
	{#snippet children({ name }, close)}
		<Dialog.Title>Delete {name}?</Dialog.Title>
		<Dialog.Description>This cannot be undone.</Dialog.Description>
		<Dialog.Close>Cancel</Dialog.Close>
		<button onclick={() => close(true)}>Delete</button>
	{/snippet}
</Dialog.Content>
```

- `open` resolves with what `close` was given, or `undefined` if the dialog was dismissed. It always resolves by the time the component is destroyed.
- Dialogs stack. Closing one dismisses those above it first. `escape` has no default, and leaving out a pair does not compile.
- `Dialog.Content` passes attributes such as `class`, `style` and `role` to the `<dialog>` element. It is rendered under the provider, so a scoped style does not reach it: use a global class. `::backdrop` works as usual.
- A dialog stays on screen until its CSS transitions end, if its style transitions `display` and `overlay` with `allow-discrete`. Focus and the result do not wait. Firefox and WebKit do not hold `display` on the way out, so there it goes at once. Keyframe animations are not waited for.
- `Dialog.Title` and `Dialog.Description` name and describe the dialog. `level` sets the heading level, 2 by default. Without a title, give `Dialog.Content` an `aria-label`.
- `Dialog.Close` dismisses the dialog, unless its `onclick` calls `preventDefault()`.
- Context inside the content comes from the component that declares it.
- A click outside does not close a dialog.

### `Popover`

A panel next to a button. It uses the same provider and Escape rules as `Dialog`, and the two nest in any order.

```svelte
<script lang="ts">
	import * as Popover from '@jannabiforever/headless-ui/popover';

	const size = Popover.use({ outsideClick: 'close', focusOnOpen: 'stay' });
</script>

<button {@attach size.trigger}>Size</button>

<Popover.Content of={size} side="bottom" align="start" gap={4}>
	{#snippet children(close)}
		<Popover.Title>Size</Popover.Title>
		<button onclick={close}>Done</button>
	{/snippet}
</Popover.Content>
```

- `outsideClick` and `focusOnOpen` have no default, because browsers decide both silently. With `'stay'`, Tab still goes from the trigger into the popover.
- An outside click closes popovers from the top down to the clicked one, or to the first that says `'stay'`. A dialog always stays.
- Closing one closes everything above it first. Opening a dialog or popover closes the popovers above the layer it is opened from.
- Focus goes back to the trigger if it was inside, even when the focused element was removed. If the user moved it elsewhere, it stays there.
- `{@attach size.anchor}` places it next to another element. `{@attach size.part}` makes a click on another element count as inside.
- To open it over a dialog, put `Popover.Content` inside that dialog. Otherwise the browser makes it unreachable, so `open` throws.

### `anchored`

Keeps any element in the top layer next to another element or a point: `{@attach anchored(() => ({ anchor, side: 'bottom' }))}`, from `@jannabiforever/headless-ui/anchored`. It uses the opposite side if yours does not fit and there is more room there, then slides along the edge to stay in view. `data-side` and `--_available-height` tell your CSS the result.

### Action types

`ActionProps`, `Press`, `PressStart` and `PressEnd` type these handlers in your own components. `HoverStart` and `HoverEnd` are types only: nothing reports hover yet.

## In scope, not built yet

- Hover behaviour
- Components such as Button and Select, without styles
- Focus management and accessibility for those components

## Not verified yet

The tests run in Chromium, Firefox and WebKit through Playwright. Safari itself, real phones and real screen readers are untested. iOS can also select text during a long press, which needs `user-select: none` in your styles.

## Development

```sh
pnpm dev                                # try press in a browser
pnpm check                              # types, including the type tests in *.test-d.ts
pnpm exec playwright install            # once, before the first test run
pnpm test                               # behaviour in Chromium, Firefox and WebKit
pnpm test --project=chromium            # one browser
pnpm rules                              # rewrite RULES.md after changing a rule
```
