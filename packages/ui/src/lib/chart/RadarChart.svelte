<script lang="ts" generics="Row, X extends CategoryKey<Row>">
	import {
		categoryAt,
		extent,
		linePath,
		lineRuns,
		niceScale,
		numberAt,
		onCircle,
		project,
		stackSeries,
		toPolar,
		type CategoryKey,
		type Point
	} from '@jannabiforever/headless-ui/chart';
	import ChartFrame from './ChartFrame.svelte';
	import { cssColor, fitText, formatNumber, textWidth } from './format.js';
	import type { ChartReadout, RadarChartProps } from './types.js';

	let {
		data,
		x,
		xLabel,
		formatX,
		series,
		formatValue = formatNumber,
		height = 280,
		...rest
	}: RadarChartProps<Row, X> = $props();

	let measured = $state(0);
	const width = $derived(measured || 640);

	const names = $derived(
		data.map((row) => {
			const value = categoryAt(row, x);
			return formatX ? formatX(value, row) : String(value);
		})
	);
	const values = $derived(series.map(({ key }) => data.map((row) => numberAt(row, key))));
	const scale = $derived.by(() => {
		const [min, max] = extent(stackSeries(values, 'none')) ?? [0, 1];
		return niceScale(Math.min(0, min), Math.max(0, max), 4);
	});

	const center = $derived({ x: width / 2, y: height / 2 });
	const nameSpace = $derived(Math.min(Math.max(0, ...names.map(textWidth)), width * 0.25));
	const radius = $derived(Math.max(1, Math.min(height / 2 - 24, width / 2 - nameSpace - 12)));

	const spot = (index: number, value: number) =>
		onCircle(center, project(scale, value, 0, radius), index / data.length);

	const closed = (points: readonly Point[]) => `${linePath(points, 'linear')}Z`;

	/** The outline around the circle, broken where a value is missing. */
	function shape(row: readonly (number | null)[]) {
		const spots = row.map((value, index) => (value === null ? null : spot(index, value)));
		const hole = spots.indexOf(null);
		if (hole === -1) return { spots, whole: closed(spots as Point[]), runs: [] };
		// Starting after a missing value keeps a run that passes the top in one piece.
		return { spots, whole: null, runs: lineRuns([...spots.slice(hole), ...spots.slice(0, hole)], 'gap') };
	}

	const shapes = $derived(
		series.map(({ color }, index) => ({ color: cssColor(color), ...shape(values[index]!) }))
	);
	const spokes = $derived(
		names.map((name, index) => {
			const text = onCircle(center, radius + 12, index / data.length);
			return {
				name,
				text,
				end: onCircle(center, radius, index / data.length),
				side: Math.round((text.x - center.x) * 10)
			};
		})
	);

	function readout(index: number): ChartReadout {
		return {
			index,
			title: names[index]!,
			entries: series.map(({ label, color, icon }, seriesIndex) => {
				const value = values[seriesIndex]![index]!;
				return { label, color, icon, value: value === null ? null : formatValue(value) };
			})
		};
	}

	function locate(position: Point) {
		const polar = toPolar(center, position);
		return polar.radius > radius + 24 ? null : Math.round(polar.turn * data.length) % data.length;
	}
</script>

<ChartFrame
	{...rest}
	{height}
	bind:width={() => width, (value) => (measured = value)}
	count={data.length}
	axis="circular"
	{locate}
	anchor={(index) => onCircle(center, radius, index / data.length)}
	{readout}
	names={series}
	swatch="box"
	columns={[xLabel, ...series.map(({ label }) => label)]}
>
	{#snippet plot(active)}
		{#each scale.ticks as tick (tick)}
			<path class="grid" d={closed(data.map((_, index) => spot(index, tick)))} />
		{/each}
		{#each spokes as { name, end, text, side }, index (index)}
			<line class="grid" data-active={index === active} x1={center.x} y1={center.y} x2={end.x} y2={end.y} />
			<text
				x={text.x}
				y={text.y}
				dy="0.32em"
				data-active={index === active}
				text-anchor={side === 0 ? 'middle' : side > 0 ? 'start' : 'end'}>{fitText(name, nameSpace)}</text
			>
		{/each}
		{#each shapes as { color, whole, runs, spots }, seriesIndex (seriesIndex)}
			<g style:--_color={color}>
				{#if whole}<path class="shape" data-whole d={whole} />{/if}
				{#each runs as run, index (index)}
					{#if run.length === 1}
						<circle cx={run[0]!.x} cy={run[0]!.y} r="4" />
					{:else}
						<path class="shape" d={linePath(run, 'linear')} />
					{/if}
				{/each}
				{#if active !== null && spots[active]}
					<circle cx={spots[active].x} cy={spots[active].y} r="4" />
				{/if}
			</g>
		{/each}
	{/snippet}
</ChartFrame>

<style>
	.grid {
		fill: none;
		stroke: var(--ui-border);
	}
	.grid[data-active='true'] {
		stroke: var(--ui-muted-foreground);
	}
	text {
		fill: var(--ui-muted-foreground);
		font-size: var(--ui-text-xs);
	}
	text[data-active='true'] {
		fill: var(--ui-foreground);
	}
	.shape {
		fill: none;
		stroke: var(--_color);
		stroke-width: 2;
		stroke-linejoin: round;
		stroke-linecap: round;
	}
	.shape[data-whole] {
		fill: var(--_color);
		fill-opacity: 0.15;
	}
	circle {
		fill: var(--_color);
		stroke: var(--ui-background);
		stroke-width: 2;
		paint-order: stroke;
	}
</style>
