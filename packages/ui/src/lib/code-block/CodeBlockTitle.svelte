<script lang="ts">
	import type { CodeBlockPartProps } from './types.js';

	let { children, class: className, ...rest }: CodeBlockPartProps = $props();
</script>

<div {...rest} class={['title', className]}>{@render children()}</div>

<style>
	.title {
		flex: 1;
		min-inline-size: 0;
		overflow: hidden;
		color: var(--ui-muted-foreground);
		line-height: 1.5rem;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.title :global(svg) {
		margin-inline-end: var(--ui-space);
		vertical-align: -0.125em;
	}
</style>
