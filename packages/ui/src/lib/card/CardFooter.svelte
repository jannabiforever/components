<script lang="ts">
	import type { CardFooterProps } from './types.js';

	let { divided = false, children, class: className, ...rest }: CardFooterProps = $props();
</script>

<div {...rest} class={['footer', className]} data-divided={divided || undefined}>
	{@render children()}
</div>

<style>
	.footer {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: calc(var(--ui-space) * 2);
		padding-inline: var(--_card-spacing);
	}
	.footer[data-divided] {
		padding-block-start: var(--_card-spacing);
		border-block-start: 1px solid var(--ui-border);
	}
</style>
