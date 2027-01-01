<!-- Dismisses the dialog it is in. To close with a result, call the `close` that the content gets. -->
<script lang="ts">
	import type { HTMLButtonAttributes } from 'svelte/elements';
	import { getContentDialog } from './dialog.svelte.js';

	let { onclick, children, ...attributes }: HTMLButtonAttributes = $props();
	const dialog = getContentDialog();
</script>

<button
	type="button"
	{...attributes}
	onclick={(event) => {
		onclick?.(event);
		if (!event.defaultPrevented) dialog.dismissFor('user:close-button');
	}}
>
	{@render children?.()}
</button>
