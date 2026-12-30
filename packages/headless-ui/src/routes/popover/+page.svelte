<!-- For `tests/popover.spec.ts`. The address sets the options. -->
<script lang="ts">
	import { page } from '$app/state';
	import * as Dialog from '#lib/dialog/index.js';
	import Demo from './Demo.svelte';

	const get = (name: string) => page.url.searchParams.get(name);
	const escape: Dialog.EscapeRules = {
		dialog: { dialog: 'stop', popover: 'stop' },
		popover: { dialog: 'stop', popover: 'stop' }
	};
</script>

<Dialog.Provider {escape}>
	<Demo
		outsideClick={get('outside') === 'stay' ? 'stay' : 'close'}
		focusOnOpen={get('focus') === 'move' ? 'move' : 'stay'}
	/>
</Dialog.Provider>
