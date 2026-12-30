<script lang="ts">
	import { DialogProvider, type EscapeRules } from '#lib/drawer/index.js';
	import Demo from './Demo.svelte';

	const escape: EscapeRules = {
		dialog: { dialog: 'stop', popover: 'stop' },
		popover: { dialog: 'stop', popover: 'stop' }
	};
</script>

<h1>Drawer</h1>
<!-- An app puts this in its root layout. -->
<DialogProvider {escape}><Demo /></DialogProvider>
