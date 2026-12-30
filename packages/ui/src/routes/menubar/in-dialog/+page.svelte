<!-- A menubar inside a dialog, where both share one stack of layers. -->
<script lang="ts">
	import * as Dialog from '@jannabiforever/headless-ui/dialog';
	import Parts from './Parts.svelte';
</script>

<Dialog.Provider
	escape={{
		dialog: { dialog: 'stop', popover: 'stop' },
		popover: { dialog: 'stop', popover: 'stop' }
	}}
>
	<Parts />
</Dialog.Provider>
