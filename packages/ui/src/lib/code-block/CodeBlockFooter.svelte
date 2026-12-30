<script lang="ts">
	import type { CodeBlockPartProps } from './types.js';

	let { children, class: className, ...rest }: CodeBlockPartProps = $props();
</script>

<div {...rest} class={['footer', className]}>{@render children()}</div>

<style>
	.footer {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: calc(var(--ui-space) * 2);
		padding: calc(var(--ui-space) * 1.5) var(--_code-pad);
		border-block-start: 1px solid var(--ui-border);
	}
</style>
