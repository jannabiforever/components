<script lang="ts">
	import type { ButtonGroupProps } from './types.js';

	let {
		label,
		orientation = 'horizontal',
		class: className,
		children,
		...rest
	}: ButtonGroupProps = $props();
</script>

<div
	{...rest}
	role="group"
	aria-label={label}
	data-button-group=""
	data-orientation={orientation}
	class={['group', className]}
>
	{@render children()}
</div>

<style>
	.group {
		display: flex;
		align-items: stretch;
		inline-size: fit-content;
		max-inline-size: 100%;
	}

	.group[data-orientation='vertical'] {
		flex-direction: column;
	}

	/* A group of groups */
	.group:has(> :global([data-button-group])) {
		gap: calc(var(--ui-space) * 2);
	}

	.group > :global(input) {
		flex: 1;
		min-inline-size: 0;
	}

	/* The next button would cover part of the focus outline. Flex items need no `position` for this. */
	.group > :global(:is(:focus-visible, :has(:focus-visible))) {
		z-index: 1;
	}

	/*
	 * Join the items: one border between two, and round corners only at the ends. An open menu or
	 * dialog can also be a child here. It takes no space, so it is not an item, and the button before
	 * it is still the last one.
	 */
	.group[data-orientation='horizontal']:not(:has(> :global([data-button-group]))) {
		> :global(:not([popover], dialog, [hidden]):not(:nth-child(1 of :not([popover], dialog, [hidden])))) {
			border-inline-start-width: 0;
			border-start-start-radius: 0;
			border-end-start-radius: 0;
		}

		> :global(:not([popover], dialog, [hidden]):not(:nth-last-child(1 of :not([popover], dialog, [hidden])))) {
			border-start-end-radius: 0;
			border-end-end-radius: 0;
		}
	}

	.group[data-orientation='vertical']:not(:has(> :global([data-button-group]))) {
		> :global(:not([popover], dialog, [hidden]):not(:nth-child(1 of :not([popover], dialog, [hidden])))) {
			border-block-start-width: 0;
			border-start-start-radius: 0;
			border-start-end-radius: 0;
		}

		> :global(:not([popover], dialog, [hidden]):not(:nth-last-child(1 of :not([popover], dialog, [hidden])))) {
			border-end-start-radius: 0;
			border-end-end-radius: 0;
		}
	}
</style>
