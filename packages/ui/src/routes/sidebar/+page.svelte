<script lang="ts">
	import { DialogProvider, type EscapeRules } from '#lib/dialog/index.js';
	import {
		type SidebarCollapse,
		SidebarProvider,
		type SidebarSide,
		type SidebarVariant
	} from '#lib/sidebar/index.js';
	import Demo from './Demo.svelte';

	const escape: EscapeRules = {
		dialog: { dialog: 'stop', popover: 'stop' },
		popover: { dialog: 'stop', popover: 'stop' }
	};
	const collapses = ['offcanvas', 'icon'] as const;
	const sides = ['left', 'right'] as const;
	const variants = ['sidebar', 'floating', 'inset'] as const;
	let collapse = $state<SidebarCollapse>('offcanvas');
	let side = $state<SidebarSide>('left');
	let variant = $state<SidebarVariant>('sidebar');
	let log = $state<string[]>([]);
</script>

<h1>Sidebar</h1>
<p>
	<label>Collapse <select bind:value={collapse}>{#each collapses as value (value)}<option>{value}</option>{/each}</select></label>
	<label>Side <select bind:value={side}>{#each sides as value (value)}<option>{value}</option>{/each}</select></label>
	<label>Variant <select bind:value={variant}>{#each variants as value (value)}<option>{value}</option>{/each}</select></label>
</p>
<p>Changes: <output>{log.join(', ')}</output></p>

<!-- An app puts this in its root layout. -->
<DialogProvider {escape}>
	<SidebarProvider
		label="Main"
		shortcut="Mod+b"
		{collapse}
		onstatechange={(state, cause) => log.push(`${cause} ${state.view}`)}
	>
		<Demo {side} {variant} />
	</SidebarProvider>
</DialogProvider>
