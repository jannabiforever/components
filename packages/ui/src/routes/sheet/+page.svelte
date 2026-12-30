<script lang="ts">
	import * as Sheet from '#lib/sheet/index.js';
	import Demo from './Demo.svelte';

	const escape: Sheet.EscapeRules = {
		dialog: { dialog: 'stop', popover: 'stop' },
		popover: { dialog: 'stop', popover: 'stop' }
	};
</script>

<h1>Sheet</h1>
<!-- An app puts this in its root layout. -->
<Sheet.Provider {escape}><Demo /></Sheet.Provider>
