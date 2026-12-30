<script lang="ts">
	import type { CodeBlockPartProps } from './types.js';

	let { children, class: className, ...rest }: CodeBlockPartProps = $props();
</script>

<div {...rest} class={['header', className]}>{@render children()}</div>

<style>
	.header {
		display: flex;
		align-items: center;
		gap: calc(var(--ui-space) * 2);
		padding: calc(var(--ui-space) * 1.5) var(--_code-pad);
		border-block-end: 1px solid var(--ui-border);
	}
</style>
