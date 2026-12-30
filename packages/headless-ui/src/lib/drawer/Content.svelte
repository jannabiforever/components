<script
	lang="ts"
	generics="Data, Result, const Points extends SnapPoints = readonly ['full']"
>
	import DialogContent from '../dialog/Content.svelte';
	import { Drawer, setDrawer } from './drawer.svelte.js';
	import type { DrawerContentProps, SnapPoints } from './types.js';

	let {
		of,
		side,
		swipe,
		outsideClick,
		snapPoints,
		snap = $bindable(),
		style,
		children,
		...attributes
	}: DrawerContentProps<Data, Result, Points> = $props();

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
		get outsideClick() {
			return outsideClick;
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
