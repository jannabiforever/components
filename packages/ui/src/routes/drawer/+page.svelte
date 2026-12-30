<script lang="ts">
	import * as Drawer from '#lib/drawer/index.js';
	import Demo from './Demo.svelte';

	const escape: Drawer.EscapeRules = {
		dialog: { dialog: 'stop', popover: 'stop' },
		popover: { dialog: 'stop', popover: 'stop' }
	};
</script>

<h1>Drawer</h1>
<!-- An app puts this in its root layout. -->
<Drawer.Provider {escape}><Demo /></Drawer.Provider>
