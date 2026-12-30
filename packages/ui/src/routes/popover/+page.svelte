<script lang="ts">
	import * as Dialog from '#lib/dialog/index.js';
	import Demo from './Demo.svelte';

	const escape: Dialog.EscapeRules = {
		dialog: { dialog: 'stop', popover: 'stop' },
		popover: { dialog: 'stop', popover: 'stop' }
	};
</script>

<h1>Popover</h1>
<!-- An app puts this in its root layout. Dialogs and popovers share it. -->
<Dialog.Provider {escape}><Demo /></Dialog.Provider>
