<!-- A menu between two dialogs. `?menu=continue` lets one Escape close the dialog below it too. -->
<script lang="ts">
	import { page } from '$app/state';
	import * as Dialog from '@jannabiforever/headless-ui/dialog';
	import Parts from './Parts.svelte';

	const popover = $derived(page.url.searchParams.get('menu') === 'continue' ? 'continue' : 'stop');
</script>

<Dialog.Provider
	escape={{ dialog: { dialog: 'stop', popover }, popover: { dialog: 'stop', popover: 'stop' } }}
>
	<Parts />
</Dialog.Provider>
