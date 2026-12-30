<script lang="ts">
	import type { ItemTitleProps } from './types.js';

	let { children, class: className, ...rest }: ItemTitleProps = $props();
</script>

<div {...rest} class={['title', className]}>{@render children()}</div>

<style>
	.title {
		font-weight: 500;
		overflow-wrap: anywhere;
	}
	.title > :global(a) {
		color: inherit;
	}
</style>
