<script lang="ts">
	import type { CollapsibleContentProps } from './types.js';

	let { of, children, class: className, ...rest }: CollapsibleContentProps = $props();
</script>

<div {...rest} {...of.panel} class={['panel', className]}>
	<div class="clip">{@render children()}</div>
</div>

<style>
	/* The open row is as tall as the content, so the height can move without measuring it. */
	.panel:not([hidden]),
	.panel[hidden='until-found'] {
		display: grid;
		grid-template-rows: 1fr;
		grid-template-columns: minmax(0, 1fr);
		transition:
			grid-template-rows var(--ui-duration) var(--ui-ease),
			/* Keeps the content painted until it is closed. */
			content-visibility var(--ui-duration) allow-discrete;
	}
	.panel[hidden='until-found'] {
		grid-template-rows: 0fr;
	}
	.clip {
		min-height: 0;
		overflow: hidden;
	}
	/* Once open, stop clipping, or focus outlines at the edge would be cut off. */
	.panel:not([hidden]) > .clip {
		overflow: visible;
		transition: overflow 0s var(--ui-duration) allow-discrete;
	}
</style>
