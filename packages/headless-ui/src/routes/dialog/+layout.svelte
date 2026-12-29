<script lang="ts">
	import * as Dialog from '#lib/dialog/index.js';
	import type { EscapeRules } from '#lib/layers/rules.js';

	const escape: EscapeRules = {
		dialog: { dialog: 'stop', popover: 'stop' },
		popover: { dialog: 'stop', popover: 'stop' }
	};
	let { children } = $props();
</script>

<Dialog.Provider {escape}>{@render children()}</Dialog.Provider>
