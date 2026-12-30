<script lang="ts">
	import type { CardContentProps } from './types.js';

	let { flush = false, children, class: className, ...rest }: CardContentProps = $props();
</script>

<div {...rest} class={['content', className]} data-flush={flush || undefined}>
	{@render children()}
</div>

<style>
	.content {
		padding-inline: var(--_card-spacing);
	}
	.content[data-flush] {
		padding-inline: 0;
	}
</style>
