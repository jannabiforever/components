<script lang="ts">
	import type { InputGroupTextProps } from './types.js';

	let { children, class: className, ...rest }: InputGroupTextProps = $props();
</script>

<span {...rest} class={['text', className]}>{@render children()}</span>

<style>
	.text {
		display: inline-flex;
		align-items: center;
		gap: calc(var(--ui-space) * 2);
	}
	.text > :global(svg) {
		flex-shrink: 0;
		inline-size: 1rem;
		block-size: 1rem;
	}
</style>
