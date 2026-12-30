<!--
@component
Holds the state of one sidebar for everything inside it. It renders no element. It needs a
`Dialog.Provider` above it, for the sheet on narrow screens.
-->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { setSidebar, SidebarHandle, type SidebarOptions } from './sidebar.svelte.js';

	let { children, ...options }: SidebarOptions & { children: Snippet } = $props();
	const id = $props.id();
	const sidebar = setSidebar(new SidebarHandle(id, () => options));
</script>

<svelte:window onkeydown={(event) => sidebar.onkeydown(event)} />

{@render children()}
