<script lang="ts">
	import styles from './item.module.css';
	import { getPlace, setPlace } from './place.js';
	import type { ItemProps } from './types.js';

	let {
		variant = 'default',
		size = 'default',
		children,
		class: className,
		...rest
	}: ItemProps = $props();

	const inGroup = getPlace() === 'group';
	setPlace('item');
</script>

<svelte:element
	this={inGroup ? 'li' : 'div'}
	{...rest}
	class={[styles.item, className]}
	data-variant={variant}
	data-size={size}
>
	{@render children()}
</svelte:element>
