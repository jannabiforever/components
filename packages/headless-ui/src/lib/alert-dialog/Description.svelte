<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { getAlertDialog } from './alert-dialog.svelte.js';

	let { children, ...rest }: Omit<HTMLAttributes<HTMLParagraphElement>, 'id'> = $props();
	const { descriptionId } = getAlertDialog();
</script>

<p {...rest} id={descriptionId}>{@render children?.()}</p>
