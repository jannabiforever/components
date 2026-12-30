<script lang="ts">
	import * as Dialog from '#lib/dialog/index.js';
	import type { EscapeRules } from '#lib/layer-model.js';
	import Demo from './Demo.svelte';

	const escape: EscapeRules = {
		dialog: { dialog: 'stop', popover: 'stop' },
		popover: { dialog: 'stop', popover: 'stop' }
	};
</script>

<Dialog.Provider {escape}><Demo /></Dialog.Provider>
