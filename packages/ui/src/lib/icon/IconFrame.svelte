<script lang="ts">
	import type { IconFrameProps } from './types.js';

	let { label, children, class: className, ...rest }: IconFrameProps = $props();
</script>

<svg
	viewBox="0 0 24 24"
	fill="none"
	stroke="currentColor"
	stroke-width="2"
	stroke-linecap="round"
	stroke-linejoin="round"
	{...rest}
	role={label === undefined ? undefined : 'img'}
	aria-label={label}
	aria-hidden={label === undefined ? 'true' : undefined}
	class={['icon', className]}
>
	{@render children()}
</svg>

<style>
	/* Sized by font-size, so an icon fits the text beside it. */
	.icon {
		width: 1em;
		height: 1em;
		flex-shrink: 0;
	}
</style>
