<script lang="ts">
	import { getCarousel } from './context.js';
	import type { CarouselContentProps } from './types.js';

	let { class: className, style, onkeydown, children, ...rest }: CarouselContentProps = $props();

	const context = getCarousel();
	const { carousel } = context;
</script>

<!-- Focusable, because something that scrolls must be reachable without a mouse. Browsers differ on
     whether they do this by themselves. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
	{...rest}
	role="group"
	tabindex="0"
	class={['content', className]}
	style="{carousel.viewportStyle}{style ?? ''}"
	data-orientation={context.orientation}
	data-dragging={carousel.dragging ? '' : undefined}
	data-carousel-viewport=""
	onkeydown={(event) => {
		onkeydown?.(event);
		carousel.onkeydown(event);
	}}
	{@attach carousel.viewport}
>
	{@render children()}
</div>

<style>
	.content {
		/* Slides are measured against it. */
		position: relative;
		display: flex;
		gap: calc(var(--ui-space) * var(--_spacing));
		scrollbar-width: none;
		/* The buttons line up with it. */
		anchor-name: --_carousel-content;
	}

	.content[data-orientation='vertical'] {
		flex-direction: column;
	}

	.content[data-dragging] {
		cursor: grabbing;
	}

	.content:focus-visible {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}
</style>
