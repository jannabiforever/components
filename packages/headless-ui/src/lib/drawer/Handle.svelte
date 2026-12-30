<!--
@component
The part of a drawer that a mouse can drag. It is a button, because not everyone can drag: with
several snap points a click goes to the next one, and with one it closes the drawer if `swipe` does.
-->
<script lang="ts">
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import { getDrawer } from './drawer.svelte.js';

	let {
		label,
		...rest
	}: Omit<HTMLButtonAttributes, 'aria-label' | 'type' | 'onclick'> & {
		/** What a click does, for screen readers, such as "Resize" or "Close". */
		label: string;
	} = $props();
	const drawer = getDrawer();
</script>

<button {...rest} type="button" aria-label={label} data-drawer-handle onclick={() => drawer.step()}
></button>
