<!--
@component
The part of a drawer that a mouse can drag. It is a button, because not everyone can drag: with
several snap points a click goes to the next one, and with one it closes the drawer if `swipe` does.
-->
<script lang="ts">
	import { getDrawer } from './drawer.svelte.js';
	import type { DrawerHandleProps } from './types.js';

	let { label, ...rest }: DrawerHandleProps = $props();
	const drawer = getDrawer();
</script>

<button {...rest} type="button" aria-label={label} data-drawer-handle onclick={() => drawer.step()}
></button>
