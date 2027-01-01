<!-- For `tests/closing-rules.spec.ts`. `?choice=stay` turns off what an option can turn off. -->
<script lang="ts">
	import { page } from '$app/state';
	import * as Dialog from '#lib/dialog/index.js';
	import Demo from './Demo.svelte';

	const escape: Dialog.EscapeRules = {
		dialog: { dialog: 'stop', popover: 'stop' },
		popover: { dialog: 'stop', popover: 'stop' }
	};
	const choice = $derived(page.url.searchParams.get('choice') === 'stay' ? 'stay' : 'close');
</script>

<Dialog.Provider {escape}><Demo {choice} /></Dialog.Provider>
