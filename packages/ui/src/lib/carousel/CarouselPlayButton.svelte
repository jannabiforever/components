<script lang="ts">
	import { IconButton } from '../button/index.js';
	import { IconFrame } from '../icon/index.js';
	import { getCarousel } from './context.js';
	import type { CarouselPlayButtonProps } from './types.js';

	let {
		playLabel,
		pauseLabel,
		variant = 'outline',
		size = 'sm',
		onpress,
		...rest
	}: CarouselPlayButtonProps = $props();

	const { carousel } = getCarousel();
</script>

<IconButton
	{...rest}
	{variant}
	{size}
	label={carousel.playing ? pauseLabel : playLabel}
	onpress={(press) => {
		onpress?.(press);
		carousel.togglePlaying();
	}}
	{@attach carousel.toggle}
>
	<IconFrame>
		{#if carousel.playing}
			<path d="M9 6v12M15 6v12" />
		{:else}
			<path d="M8 5l11 7-11 7z" />
		{/if}
	</IconFrame>
</IconButton>
