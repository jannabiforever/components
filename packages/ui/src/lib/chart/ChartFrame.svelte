<script lang="ts">
	import { ChartCursor, type CursorAxis, type Point } from '@jannabiforever/headless-ui/chart';
	import type { Snippet } from 'svelte';
	import { cssColor } from './format.js';
	import type { ChartBaseProps, ChartColor, ChartReadout } from './types.js';

	interface Props extends Omit<ChartBaseProps, 'formatValue' | 'height'> {
		height: number;
		width: number;
		count: number;
		axis: CursorAxis;
		locate: (position: Point) => number | null;
		/** Where the tooltip points. */
		anchor: (index: number) => Point;
		readout: (index: number) => ChartReadout;
		names: readonly { label: string; color: ChartColor; icon?: Snippet | undefined }[];
		swatch: 'box' | 'line';
		/** Column headings of the table: the names, then one for each value. */
		columns: readonly [string | undefined, ...string[]];
		plot: Snippet<[active: number | null]>;
		overlay?: Snippet | undefined;
	}

	let {
		label,
		height,
		width = $bindable(),
		count,
		axis,
		locate,
		anchor,
		readout,
		names,
		swatch,
		columns,
		plot,
		overlay,
		legend,
		indicator = 'dot',
		tooltip,
		empty,
		escape = 'cursor',
		table = 'screen-reader',
		tableLabel = 'Data table',
		noValue = '–',
		class: className,
		...rest
	}: Props = $props();

	const cursor = new ChartCursor({
		count: () => count,
		axis: () => axis,
		escape: () => escape,
		locate: (position) => locate(position)
	});

	const legendPosition = $derived(legend ?? (names.length > 1 ? 'bottom' : 'none'));
	const active = $derived(cursor.index === null ? null : readout(cursor.index));
	const at = $derived(cursor.index === null ? null : anchor(cursor.index));

	function describe({ title, entries }: ChartReadout) {
		return `${title}: ${entries.map((entry) => `${entry.label} ${entry.value ?? noValue}`).join(', ')}`;
	}
</script>

{#snippet key(color: ChartColor, icon: Snippet | undefined, shape: string)}
	<span class="key" data-shape={icon ? 'icon' : shape} style:--_color={cssColor(color)} aria-hidden="true">
		{@render icon?.()}
	</span>
{/snippet}

{#snippet legendList()}
	<ul class="legend">
		{#each names as name, index (index)}
			<li>{@render key(name.color, name.icon, swatch)}{name.label}</li>
		{/each}
	</ul>
{/snippet}

{#snippet dataTable()}
	<table>
		<caption>{label}</caption>
		<thead>
			<tr>
				{#each columns as column, index (index)}
					{#if column === undefined}<td></td>{:else}<th scope="col">{column}</th>{/if}
				{/each}
			</tr>
		</thead>
		<tbody>
			{#each { length: count }, index}
				{@render tableRow(readout(index))}
			{/each}
		</tbody>
	</table>
{/snippet}

{#snippet tableRow(row: ChartReadout)}
	<tr>
		<th scope="row">{row.title}</th>
		{#each row.entries as entry, column (column)}<td>{entry.value ?? noValue}</td>{/each}
	</tr>
{/snippet}

<figure {...rest} class={['chart', className]} aria-label={label}>
	{#if legendPosition === 'top'}{@render legendList()}{/if}
	<div class="plot" style:height="{height}px" bind:clientWidth={width}>
		{#if count === 0}
			<div class="overlay">{@render empty?.()}</div>
		{:else}
			<svg viewBox="0 0 {width} {height}" aria-hidden="true">{@render plot(cursor.index)}</svg>
			{#if overlay}<div class="overlay">{@render overlay()}</div>{/if}
			<!-- A slider is the role for one position moved with arrow keys, and touch screen readers know it. -->
			<div
				class="cursor"
				data-axis={axis}
				role="slider"
				tabindex="0"
				aria-label={label}
				aria-orientation={axis === 'vertical' ? 'vertical' : 'horizontal'}
				aria-valuemin={1}
				aria-valuemax={count}
				aria-valuenow={cursor.readingIndex + 1}
				aria-valuetext={describe(readout(cursor.readingIndex))}
				{@attach cursor.attach}
			></div>
			{#if active && at}
				<div
					class="tooltip"
					aria-hidden="true"
					data-side={at.x > width / 2 ? 'left' : 'right'}
					style:left="{at.x}px"
					style:top="{Math.max(0, Math.min(height, at.y))}px"
				>
					{#if tooltip}
						{@render tooltip(active)}
					{:else}
						<div class="title" dir="auto">{active.title}</div>
						{#each active.entries as entry, index (index)}
							<div class="entry">
								{#if indicator !== 'none' || entry.icon}
									{@render key(entry.color, entry.icon, indicator)}
								{/if}
								<span>{entry.label}</span>
								<strong>{entry.value ?? noValue}</strong>
							</div>
						{/each}
					{/if}
				</div>
			{/if}
		{/if}
	</div>
	{#if legendPosition === 'bottom'}{@render legendList()}{/if}
	{#if count > 0}
		{#if table === 'details'}
			<details><summary>{tableLabel}</summary>{@render dataTable()}</details>
		{:else}
			<div class="hidden">{@render dataTable()}</div>
		{/if}
	{/if}
</figure>

<style>
	.chart {
		position: relative;
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: calc(var(--ui-space) * 3);
		margin: 0;
		font-size: var(--ui-text-xs);
		color: var(--ui-foreground);
	}
	.plot {
		position: relative;
	}
	/* Drawn left to right in every language, which the arrow keys rely on. */
	svg {
		display: block;
		width: 100%;
		height: 100%;
		direction: ltr;
		overflow: visible;
	}
	.cursor {
		position: absolute;
		inset: 0;
		border-radius: var(--ui-radius-md);
		/* A finger moves along the points, and still scrolls the page the other way. */
		touch-action: pan-y;
	}
	.cursor[data-axis='vertical'] {
		touch-action: pan-x;
	}
	.cursor[data-axis='circular'] {
		touch-action: manipulation;
	}
	.cursor:focus-visible {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}
	.overlay {
		position: absolute;
		inset: 0;
		display: grid;
		place-content: center;
		text-align: center;
	}
	.tooltip {
		position: absolute;
		z-index: 1;
		box-sizing: border-box;
		display: grid;
		gap: var(--ui-space);
		width: max-content;
		max-width: 50%;
		min-width: min(8rem, 50%);
		padding: calc(var(--ui-space) * 2) calc(var(--ui-space) * 2.5);
		border: 1px solid var(--ui-border);
		border-radius: var(--ui-radius-md);
		background: var(--ui-popover);
		color: var(--ui-popover-foreground);
		box-shadow: var(--ui-shadow-lg);
		pointer-events: none;
		translate: 12px -50%;
	}
	.tooltip[data-side='left'] {
		translate: calc(-100% - 12px) -50%;
	}
	.title {
		font-weight: 500;
	}
	.entry {
		display: flex;
		align-items: center;
		gap: calc(var(--ui-space) * 2);
		color: var(--ui-muted-foreground);
	}
	.entry strong {
		margin-inline-start: auto;
		font-weight: 500;
		font-variant-numeric: tabular-nums;
		color: var(--ui-popover-foreground);
	}
	.key {
		flex: none;
		width: 0.625rem;
		height: 0.625rem;
		border-radius: 2px;
		background: var(--_color);
		/* High contrast mode would otherwise paint every key the same. */
		forced-color-adjust: none;
	}
	.key[data-shape='line'] {
		height: 2px;
	}
	.key[data-shape='dashed'] {
		height: 0;
		border-top: 2px dashed var(--_color);
		border-radius: 0;
		background: none;
	}
	.key[data-shape='icon'] {
		display: grid;
		width: auto;
		height: auto;
		background: none;
		color: var(--_color);
	}
	.legend {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: var(--ui-space) calc(var(--ui-space) * 4);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.legend li {
		display: flex;
		align-items: center;
		gap: calc(var(--ui-space) * 1.5);
	}
	.hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
	summary {
		width: fit-content;
		color: var(--ui-muted-foreground);
		cursor: pointer;
	}
	summary:focus-visible {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}
	details {
		overflow-x: auto;
	}
	table {
		width: 100%;
		border-collapse: collapse;
		font-variant-numeric: tabular-nums;
	}
	caption {
		padding-block: calc(var(--ui-space) * 2);
		text-align: start;
		color: var(--ui-muted-foreground);
	}
	th,
	td {
		padding: calc(var(--ui-space) * 1.5) calc(var(--ui-space) * 2);
		border-bottom: 1px solid var(--ui-border);
		text-align: end;
		font-weight: 400;
	}
	th:first-child {
		text-align: start;
	}
	thead th {
		font-weight: 500;
	}
</style>
