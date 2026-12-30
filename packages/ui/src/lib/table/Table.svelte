<script lang="ts">
	import { setTable } from './context.js';
	import type { TableProps } from './types.js';

	let { children, class: className, ...rest }: TableProps = $props();

	const table = $state<{ captionId: string | undefined }>({ captionId: undefined });
	setTable(table);

	let wrapperWidth = $state(0);
	let tableWidth = $state(0);

	// Safari does not make a scroller focusable by itself. One that has nothing to scroll is no tab stop.
	const scroller = $derived(
		tableWidth > wrapperWidth
			? ({
					role: 'region',
					tabindex: 0,
					'aria-label': rest['aria-label'],
					'aria-labelledby':
						rest['aria-labelledby'] ?? (rest['aria-label'] ? undefined : table.captionId)
				} as const)
			: {}
	);
</script>

<div {...scroller} class="wrapper" bind:clientWidth={wrapperWidth}>
	<table {...rest} class={['table', className]} bind:offsetWidth={tableWidth}>
		{@render children()}
	</table>
</div>

<style>
	.wrapper {
		/* Keeps absolutely positioned content, such as VisuallyHidden, from widening the page. */
		position: relative;
		overflow-x: auto;
	}
	.wrapper:focus-visible {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}
	.table {
		width: 100%;
		border-collapse: collapse;
		font-size: var(--ui-text-sm);
		line-height: 1.5;
	}
</style>
