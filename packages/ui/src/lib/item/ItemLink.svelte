<script lang="ts">
	import styles from './item.module.css';
	import { getPlace, setPlace } from './place.js';
	import type { ItemLinkProps } from './types.js';

	let {
		variant = 'default',
		size = 'default',
		children,
		class: className,
		...rest
	}: ItemLinkProps = $props();

	const inGroup = getPlace() === 'group';
	setPlace('link');
</script>

{#snippet link()}
	<a {...rest} class={[styles.item, className]} data-variant={variant} data-size={size}>
		{@render children()}
	</a>
{/snippet}

{#if inGroup}<li>{@render link()}</li>{:else}{@render link()}{/if}

<style>
	/* A grid, so that the link fills the item when a row of a grid makes it taller. */
	li {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}
</style>
