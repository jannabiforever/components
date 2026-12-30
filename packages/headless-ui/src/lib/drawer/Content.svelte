<script
	lang="ts"
	generics="Data, Result, const Points extends readonly [SnapPoint, ...SnapPoint[]] = readonly ['full']"
>
	import type { Snippet } from 'svelte';
	import DialogContent from '../dialog/Content.svelte';
	import type { DialogAttributes, DialogHandle } from '../dialog/dialog.svelte.js';
	import { Drawer, setDrawer } from './drawer.svelte.js';
	import type { CloseOrStay, Side, SnapPoint } from './gesture.js';

	let {
		of,
		side,
		swipe,
		outside,
		snapPoints,
		snap = $bindable(),
		style,
		children,
		...attributes
	}: DialogAttributes & {
		/** From `Dialog.use()`. A `Dialog.Content` could show the same one. */
		of: DialogHandle<Data, Result>;
		/** The edge of the screen it is attached to. */
		side: Side;
		/** What swiping it off the screen does. */
		swipe: CloseOrStay;
		/** What a click outside it does. */
		outside: CloseOrStay;
		/** Where it can rest, from smallest to largest. Without this it always shows in full. */
		snapPoints?: Points | undefined;
		/** Where it rests now. Closing clears it, and `undefined` means the first snap point. */
		snap?: Points[number] | undefined;
		children: Snippet<[data: Data, close: (result: Result) => void]>;
	} = $props();

	type Snap = Points[number] | 'full';
	const points = $derived<readonly [Snap, ...Snap[]]>(snapPoints ?? ['full']);

	const drawer = new Drawer<Snap>({
		get of() {
			return of;
		},
		get side() {
			return side;
		},
		get swipe() {
			return swipe;
		},
		get outside() {
			return outside;
		},
		get snapPoints() {
			return points;
		},
		get snap() {
			return snap ?? points[0];
		},
		set snap(value) {
			snap = value;
		}
	});
	setDrawer(drawer);

	const open = $derived(of.current !== undefined);
	$effect(() => {
		if (open) return () => (snap = undefined);
	});
</script>

<DialogContent
	{...attributes}
	{of}
	{children}
	data-drawer={side}
	data-snap={snap ?? points[0]}
	data-dragging={drawer.dragging ? '' : undefined}
	data-covered={drawer.covered ? '' : undefined}
	style="{style ?? ''};translate:{drawer.translate}"
	{@attach drawer.attach}
/>
