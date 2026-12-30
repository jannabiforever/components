<script lang="ts">
	import type { CardTitleProps } from './types.js';

	let { level, children, class: className, ...rest }: CardTitleProps = $props();
</script>

<svelte:element this={level === 'none' ? 'div' : `h${level}`} {...rest} class={['title', className]}>
	{@render children()}
</svelte:element>

<style>
	.title {
		margin: 0;
		font-size: var(--_card-title-size);
		font-weight: 600;
		line-height: 1.375;
		overflow-wrap: anywhere;
	}
</style>
