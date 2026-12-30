<script lang="ts">
	import type { EmptyTitleProps } from './types.js';

	let { level, class: className, children, ...rest }: EmptyTitleProps = $props();
</script>

<svelte:element this={level ? `h${level}` : 'div'} {...rest} class={['title', className]}>
	{@render children()}
</svelte:element>

<style>
	.title {
		margin: 0;
		font-size: var(--ui-text-lg);
		font-weight: 500;
		letter-spacing: -0.025em;
		line-height: 1.5;
	}
</style>
