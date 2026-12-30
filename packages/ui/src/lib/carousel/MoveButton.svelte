<script lang="ts">
	import { IconButton } from '../button/index.js';
	import { Icon } from '../icon/index.js';
	import { getCarousel } from './context.js';
	import styles from './move-button.module.css';
	import type { CarouselMoveButtonProps } from './types.js';

	let {
		to,
		variant = 'outline',
		size = 'sm',
		class: className,
		onpress,
		onkeydown,
		children,
		...rest
	}: CarouselMoveButtonProps & { to: 'previous' | 'next' } = $props();

	const context = getCarousel();
	const { carousel } = context;
	const vertical = $derived(context.orientation === 'vertical');
</script>

<!-- Not `disabled`, because the button would lose focus on reaching the end. -->
<IconButton
	{...rest}
	{variant}
	{size}
	class={[styles.move, className]}
	aria-disabled={!carousel.can(to)}
	data-move={to}
	data-orientation={context.orientation}
	onpress={(press) => {
		onpress?.(press);
		carousel.move(to);
	}}
	onkeydown={(event) => {
		onkeydown?.(event);
		carousel.onkeydown(event);
	}}
>
	{#if children}
		{@render children()}
	{:else if to === 'previous'}
		<Icon name={vertical ? 'chevron-up' : 'chevron-left'} />
	{:else}
		<Icon name={vertical ? 'chevron-down' : 'chevron-right'} />
	{/if}
</IconButton>
