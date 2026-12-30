<script lang="ts">
	import type { HTMLAttributes } from 'svelte/elements';
	import { getAlertDialog } from './alert-dialog.svelte.js';

	let { children, ...rest }: Omit<HTMLAttributes<HTMLHeadingElement>, 'id'> = $props();
	const { titleId } = getAlertDialog();
</script>

<h2 {...rest} id={titleId}>{@render children?.()}</h2>
