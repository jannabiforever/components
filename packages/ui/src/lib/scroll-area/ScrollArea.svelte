<script lang="ts">
	import { createScrollArea } from '@jannabiforever/headless-ui/scroll-area';
	import type { ScrollAreaProps } from './types.js';

	let {
		label,
		children,
		orientation = 'vertical',
		bars = 'auto',
		class: className,
		style,
		dir,
		hidden,
		...rest
	}: ScrollAreaProps = $props();

	const area = createScrollArea(() => ({ orientation, bars }));
</script>

<div
	{...area.rootProps}
	class={['scroll-area', className]}
	{style}
	{dir}
	{hidden}
	data-orientation={orientation}
	data-bars={bars}
>
	<div {...rest} aria-label={label} {...area.viewportProps} class="viewport">
		<div {...area.contentProps} class="content">{@render children()}</div>
	</div>
	{#each area.bars as bar (bar.axis)}
		<div {...bar.props} class="bar"><div {...bar.thumbProps} class="thumb"></div></div>
	{/each}
</div>

<style>
	.scroll-area {
		--_bar: calc(var(--ui-space) * 2.5);
		position: relative;
		display: flex;
		flex-direction: column;
		/* Otherwise a flex or grid parent makes it as long as its content, and nothing scrolls. */
		min-inline-size: 0;
		min-block-size: 0;
	}
	.scroll-area[hidden] {
		display: none;
	}

	/* Fills a box with a height, and also stops at a max-height, which `height: 100%` does not. */
	.viewport {
		flex: 1 1 auto;
		min-block-size: 0;
		border-radius: inherit;
		overflow: hidden;
		/* Keeps a z-index in the content below the bars. */
		isolation: isolate;
	}
	[data-orientation='vertical'] > .viewport {
		overflow-y: auto;
	}
	[data-orientation='horizontal'] > .viewport {
		overflow-x: auto;
	}
	[data-orientation='both'] > .viewport {
		overflow: auto;
	}
	.viewport:focus-visible {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}

	.content {
		/* Counts the outer margins of the children. */
		display: flow-root;
	}
	/* Grows with a wide child, so that its size changes are seen. Text still wraps. */
	:is([data-orientation='horizontal'], [data-orientation='both']) > .viewport > .content {
		min-inline-size: min-content;
	}

	.bar {
		display: none;
	}

	/*
	 * Three cases keep the native bars:
	 * - Touch screens. Theirs float over the content and only show the position, and a drawn one is
	 *   too thin for a finger.
	 * - Forced colours, where the system paints them in the user's colours.
	 * - No scripts, because nothing would move the thumb.
	 */
	@media (scripting: enabled) and (forced-colors: none) and (not ((hover: none) and (pointer: coarse))) {
		.viewport {
			scrollbar-width: none;
		}
		/* Safari before 18.2 */
		.viewport::-webkit-scrollbar {
			display: none;
		}
		[data-bars='always']:not([data-orientation='horizontal']) > .viewport {
			margin-inline-end: var(--_bar);
		}
		[data-bars='always']:not([data-orientation='vertical']) > .viewport {
			margin-block-end: var(--_bar);
		}

		.bar {
			display: block;
			position: absolute;
			touch-action: none;
			visibility: hidden;
			opacity: 0;
			transition:
				opacity var(--ui-duration) var(--ui-ease),
				visibility var(--ui-duration);
		}
		.bar[data-shown='true'] {
			visibility: visible;
			opacity: 1;
		}
		.bar[data-axis='vertical'] {
			inset-block: 2px;
			inset-inline-end: 0;
			inline-size: var(--_bar);
		}
		.bar[data-axis='horizontal'] {
			inset-inline: 2px;
			inset-block-end: 0;
			block-size: var(--_bar);
		}
		.bar[data-axis='vertical'][data-corner='true'] {
			inset-block-end: var(--_bar);
		}
		.bar[data-axis='horizontal'][data-corner='true'] {
			inset-inline-end: var(--_bar);
		}
	}

	/* A bar without a thumb must still be seen. As wide as the thumb. */
	[data-bars='always'] > .bar::before {
		content: '';
		position: absolute;
		inset: 0 2px;
		border-radius: var(--ui-radius-full);
		background: var(--ui-muted);
	}
	[data-bars='always'] > .bar[data-axis='horizontal']::before {
		inset: 2px 0;
	}

	.thumb {
		position: absolute;
		border-radius: var(--ui-radius-full);
		background: color-mix(in oklab, var(--ui-muted-foreground) 75%, transparent);
		transition: background-color var(--ui-duration-fast) var(--ui-ease);
	}
	[data-axis='vertical'] > .thumb {
		inset-inline: 2px;
	}
	[data-axis='horizontal'] > .thumb {
		inset-block: 2px;
	}
	.bar:hover > .thumb,
	[data-dragging='true'] > .thumb {
		background: var(--ui-muted-foreground);
	}
</style>
