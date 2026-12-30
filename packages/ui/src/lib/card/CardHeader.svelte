<script lang="ts">
	import type { CardHeaderProps } from './types.js';

	let { divided = false, children, class: className, ...rest }: CardHeaderProps = $props();
</script>

<div {...rest} class={['header', className]} data-divided={divided || undefined}>
	{@render children()}
</div>

<style>
	.header {
		display: grid;
		/* Without an action, the second column is empty and has no width. */
		grid-template-columns: minmax(0, 1fr) auto;
		align-items: start;
		padding-inline: var(--_card-spacing);
	}
	.header[data-divided] {
		padding-block-end: var(--_card-spacing);
		border-block-end: 1px solid var(--ui-border);
	}
	.header > :global(:not([data-card-action])) {
		grid-column: 1;
	}
	.header > :global(:not([data-card-action]) ~ :not([data-card-action])) {
		margin-block-start: calc(var(--ui-space) * 1);
	}
</style>
