<script module lang="ts">
	/** Positions inside the drawing, in pixels. "Main" runs along the points, "cross" along the values. */
	export interface AxisGeometry {
		readonly main: (index: number) => number;
		readonly cross: (value: number) => number;
		/** Room for one point along the main axis. */
		readonly band: number;
	}
</script>

<script lang="ts" generics="Row, X extends CategoryKey<Row>">
	import {
		categoryAt,
		extent,
		nearestPoint,
		niceScale,
		numberAt,
		pointCenter,
		project,
		type CategoryKey,
		type Segment,
		type Spacing
	} from '@jannabiforever/headless-ui/chart';
	import type { Snippet } from 'svelte';
	import ChartFrame from './ChartFrame.svelte';
	import { axisFormat, fitText, formatNumber, formatPercent, textWidth } from './format.js';
	import type { AxisChartProps, ChartReadout } from './types.js';

	interface Props extends AxisChartProps<Row, X> {
		/** What is drawn: `segments[series][point]`. */
		segments: readonly (readonly (Segment | null)[])[];
		spacing: Spacing;
		orientation?: 'vertical' | 'horizontal';
		fromZero?: boolean;
		percent?: boolean;
		/** What marks the active point behind the data. */
		highlight: 'band' | 'line';
		swatch: 'box' | 'line';
		marks: Snippet<[AxisGeometry, active: number | null]>;
	}

	let {
		data,
		x,
		xLabel,
		formatX,
		series,
		formatValue,
		valueAxis = true,
		grid = true,
		height = 240,
		segments,
		spacing,
		orientation = 'vertical',
		fromZero = true,
		percent = false,
		highlight,
		swatch,
		marks,
		...rest
	}: Props = $props();

	// Until the browser measures it, and on the server, the drawing scales from this width.
	let measured = $state(0);
	const width = $derived(measured || 640);
	const upright = $derived(orientation === 'vertical');

	const names = $derived(
		data.map((row) => {
			const value = categoryAt(row, x);
			return formatX ? formatX(value, row) : String(value);
		})
	);

	const scale = $derived.by(() => {
		const [min, max] = extent(segments) ?? [0, 1];
		if (percent) return niceScale(min < 0 ? -1 : 0, max > 0 ? 1 : 0, 4);
		return fromZero ? niceScale(Math.min(0, min), Math.max(0, max)) : niceScale(min, max);
	});
	const tickText = $derived(
		scale.ticks.map(percent ? formatPercent : (formatValue ?? axisFormat(scale.ticks)))
	);

	const lineHeight = 24;
	const tickSpace = $derived(valueAxis ? Math.max(...tickText.map(textWidth)) + 8 : 0);
	const nameSpace = $derived(Math.min(Math.max(0, ...names.map(textWidth)) + 8, width * 0.4));
	/** Half a name sticks out past a point that sits on the edge. */
	const overhang = $derived(
		spacing === 'edge' ? Math.min(48, Math.max(textWidth(names[0] ?? ''), textWidth(names.at(-1) ?? '')) / 2) : 0
	);
	const box = $derived(
		upright
			? {
					left: Math.max(tickSpace, overhang, 4),
					right: width - Math.max(overhang, 4),
					top: 8,
					bottom: height - lineHeight
				}
			: {
					left: nameSpace,
					right: width - (valueAxis ? textWidth(tickText.at(-1) ?? '') / 2 : 4),
					top: 4,
					bottom: height - (valueAxis ? lineHeight : 4)
				}
	);
	const length = $derived(Math.max(1, upright ? box.right - box.left : box.bottom - box.top));

	const geometry: AxisGeometry = {
		main: (index) => (upright ? box.left : box.top) + pointCenter(spacing, index, data.length, length),
		cross: (value) =>
			upright
				? project(scale, value, box.bottom, box.top)
				: project(scale, value, box.left, Math.max(box.left + 1, box.right)),
		get band() {
			return length / (spacing === 'band' ? data.length : Math.max(1, data.length - 1));
		}
	};

	/** Shows every nth name, so that they do not run into each other. */
	const every = $derived(
		Math.max(
			1,
			Math.ceil((upright ? Math.max(0, ...names.map(textWidth)) + 8 : 16) / geometry.band)
		)
	);

	function readout(index: number): ChartReadout {
		const row = data[index]!;
		return {
			index,
			title: names[index]!,
			entries: series.map(({ key, label, color, icon }) => {
				const value = numberAt(row, key);
				return { label, color, icon, value: value === null ? null : (formatValue ?? formatNumber)(value) };
			})
		};
	}

	function anchor(index: number) {
		const main = geometry.main(index);
		return upright
			? { x: main, y: (box.top + box.bottom) / 2 }
			: { x: (box.left + box.right) / 2, y: main };
	}
</script>

<ChartFrame
	{...rest}
	{height}
	bind:width={() => width, (value) => (measured = value)}
	count={data.length}
	axis={upright ? 'horizontal' : 'vertical'}
	locate={(position) =>
		nearestPoint(spacing, upright ? position.x - box.left : position.y - box.top, data.length, length)}
	{anchor}
	{readout}
	names={series}
	{swatch}
	columns={[xLabel, ...series.map(({ label }) => label)]}
>
	{#snippet plot(active)}
		{#if active !== null && highlight === 'band'}
			<rect
				class="band"
				x={upright ? geometry.main(active) - geometry.band / 2 : box.left}
				y={upright ? box.top : geometry.main(active) - geometry.band / 2}
				width={upright ? geometry.band : Math.max(0, box.right - box.left)}
				height={upright ? box.bottom - box.top : geometry.band}
			/>
		{/if}
		{#each scale.ticks.map((tick) => ({ tick, at: geometry.cross(tick) })) as { tick, at }, index (tick)}
			{#if grid || tick === 0}
				<line
					class="grid"
					data-zero={tick === 0 ? '' : undefined}
					x1={upright ? box.left : at}
					x2={upright ? box.right : at}
					y1={upright ? at : box.top}
					y2={upright ? at : box.bottom}
				/>
			{/if}
			{#if valueAxis}
				<text
					x={upright ? box.left - 8 : at}
					y={upright ? at : box.bottom + 16}
					dy={upright ? '0.32em' : undefined}
					text-anchor={upright ? 'end' : 'middle'}>{tickText[index]}</text
				>
			{/if}
		{/each}
		{#each names as name, index (index)}
			{#if index % every === 0}
				<text
					x={upright ? geometry.main(index) : box.left - 8}
					y={upright ? box.bottom + 16 : geometry.main(index)}
					dy={upright ? undefined : '0.32em'}
					text-anchor={upright ? 'middle' : 'end'}>{fitText(name, upright ? width : nameSpace - 8)}</text
				>
			{/if}
		{/each}
		{#if active !== null && highlight === 'line'}
			<line
				class="crosshair"
				x1={geometry.main(active)}
				x2={geometry.main(active)}
				y1={box.top}
				y2={box.bottom}
			/>
		{/if}
		{@render marks(geometry, active)}
	{/snippet}
</ChartFrame>

<style>
	.band {
		fill: var(--ui-muted);
	}
	.grid {
		stroke: var(--ui-border);
	}
	.grid[data-zero],
	.crosshair {
		stroke: color-mix(in oklab, var(--ui-muted-foreground) 50%, transparent);
	}
	text {
		fill: var(--ui-muted-foreground);
		font-size: var(--ui-text-xs);
		font-variant-numeric: tabular-nums;
	}
</style>
