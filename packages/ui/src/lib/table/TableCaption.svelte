<script lang="ts">
	import { getTable } from './context.js';
	import type { TableCaptionProps } from './types.js';

	const uid = $props.id();
	let { id, children, class: className, ...rest }: TableCaptionProps = $props();

	const table = getTable();
	const captionId = $derived(id ?? uid);
	$effect(() => {
		table.captionId = captionId;
		return () => (table.captionId = undefined);
	});
</script>

<caption {...rest} id={captionId} class={['caption', className]}>{@render children()}</caption>

<style>
	.caption {
		caption-side: bottom;
		padding-block-start: calc(var(--ui-space) * 4);
		color: var(--ui-muted-foreground);
		/* Centred text would be out of view in a table that scrolls. */
		text-align: start;
	}
</style>
