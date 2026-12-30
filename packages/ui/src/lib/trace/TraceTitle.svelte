<script lang="ts">
	import type { TraceTitleProps } from './types.js';

	let { children, class: className, ...rest }: TraceTitleProps = $props();
</script>

<span {...rest} class={['title', className]}>
	{@render children()}
</span>

<style>
	.title {
		min-width: 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	@media (prefers-reduced-motion: no-preference) {
		/* A mask, so the text keeps its own colour, also in forced colours. */
		:global([data-status='running']) > .title {
			mask: linear-gradient(90deg, #000 35%, rgb(0 0 0 / 30%) 50%, #000 65%) 100% 0 / 300% 100%;
			animation: shimmer 2s linear infinite;
		}
	}
	@keyframes shimmer {
		to {
			mask-position: 0 0;
		}
	}
</style>
