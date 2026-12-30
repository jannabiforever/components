<script lang="ts">
	import { paginate } from '@jannabiforever/headless-ui/pagination';
	import { Icon } from '../icon/index.js';
	import type { PaginationFrameProps } from './types.js';

	let {
		label,
		page,
		pageCount,
		previousLabel = 'Previous',
		nextLabel = 'Next',
		number,
		step,
		class: className,
		...rest
	}: PaginationFrameProps = $props();

	const pages = $derived(paginate(page, pageCount));
</script>

{#snippet previousContent()}
	<Icon name="chevron-left" data-icon="inline-start" />
	<span class="text">{previousLabel}</span>
{/snippet}

{#snippet nextContent()}
	<span class="text">{nextLabel}</span>
	<Icon name="chevron-right" data-icon="inline-end" />
{/snippet}

{#if pages.items.length > 0}
	<nav {...rest} aria-label={label} class={['pagination', className]}>
		<ul>
			<li>{@render step(pages.previous, previousLabel, previousContent)}</li>
			{#each pages.items as item (item.type === 'page' ? item.page : item.side)}
				{#if item.type === 'page'}
					<li>
						{@render number(item.page, {
							class: 'ui-pagination-number',
							'aria-current': item.current ? 'page' : undefined
						})}
					</li>
				{:else}
					<li class="gap" aria-hidden="true"><Icon name="ellipsis" /></li>
				{/if}
			{/each}
			<li>{@render step(pages.next, nextLabel, nextContent)}</li>
		</ul>
	</nav>
{/if}

<style>
	/* `:global`, because scoped styles do not reach an element inside another component. */
	ul {
		--_side: var(--ui-control-md);
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: var(--ui-space);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.gap {
		display: grid;
		place-items: center;
		inline-size: var(--_side);
		block-size: var(--ui-control-md);
		color: var(--ui-muted-foreground);
	}

	ul :global(.ui-pagination-number) {
		min-inline-size: var(--_side);
		padding-inline: calc(var(--ui-space) * 1.5);
		font-variant-numeric: tabular-nums;
	}

	/* The usual outline is too faint to be the only sign of the current page. */
	ul :global(.ui-pagination-number[aria-current]) {
		border-color: currentColor;
	}

	ul :global(.ui-pagination-step[aria-disabled]) {
		opacity: 0.5;
		background: transparent;
		color: inherit;
		translate: none;
	}

	ul :global(.ui-pagination-step:dir(rtl) svg) {
		scale: -1 1;
	}

	@media (width < 40rem) {
		ul {
			--_side: var(--ui-control-sm);
			gap: 0;
		}

		.text {
			display: none;
		}

		ul :global(.ui-pagination-step) {
			inline-size: var(--_side);
			padding: 0;
		}
	}

	/* High contrast mode gives every button the same border. */
	@media (forced-colors: active) {
		ul :global(.ui-pagination-number[aria-current]) {
			forced-color-adjust: none;
			background: Highlight;
			color: HighlightText;
		}
	}
</style>
