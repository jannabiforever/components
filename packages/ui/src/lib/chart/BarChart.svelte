<script lang="ts" generics="Row, X extends CategoryKey<Row>">
	import {
		barPath,
		numberAt,
		stackSeries,
		type BarEnd,
		type CategoryKey
	} from '@jannabiforever/headless-ui/chart';
	import AxisChart, { type AxisGeometry } from './AxisChart.svelte';
	import { cssColor } from './format.js';
	import type { BarChartProps } from './types.js';

	let {
		orientation = 'vertical',
		stack = 'none',
		maxBarSize = 24,
		data,
		series,
		...rest
	}: BarChartProps<Row, X> = $props();

	const gap = 2;
	const segments = $derived(
		stackSeries(
			series.map(({ key }) => data.map((row) => numberAt(row, key))),
			stack
		)
	);

	/** In a stack, only the bar furthest from zero on its side has a free end to round. */
	function isOuter(seriesIndex: number, point: number, sign: number) {
		if (stack === 'none') return true;
		return !segments
			.slice(seriesIndex + 1)
			.some((other) => other[point] && Math.sign(other[point].to - other[point].from) === sign);
	}

	function bar(geometry: AxisGeometry, seriesIndex: number, point: number): string {
		const segment = segments[seriesIndex]?.[point];
		if (!segment || segment.from === segment.to) return '';
		const lanes = stack === 'none' ? series.length : 1;
		const size = Math.max(1, Math.min(maxBarSize, (geometry.band * 0.8 - gap * (lanes - 1)) / lanes));
		const lane = stack === 'none' ? seriesIndex : 0;
		const main = geometry.main(point) - (size * lanes + gap * (lanes - 1)) / 2 + lane * (size + gap);

		const sign = Math.sign(segment.to - segment.from);
		let from = geometry.cross(segment.from);
		const to = geometry.cross(segment.to);
		// Leaves a gap after the bar below, unless that would hide a thin bar.
		if (segment.from !== 0 && Math.abs(to - from) > gap * 2) from += Math.sign(to - from) * gap;

		const start = Math.min(from, to);
		const extent = Math.abs(to - from);
		const upright = orientation === 'vertical';
		const end: BarEnd = !isOuter(seriesIndex, point, sign)
			? 'none'
			: upright
				? sign > 0
					? 'top'
					: 'bottom'
				: sign > 0
					? 'right'
					: 'left';
		return upright
			? barPath(main, start, size, extent, 4, end)
			: barPath(start, main, extent, size, 4, end);
	}
</script>

<AxisChart
	{...rest}
	{data}
	{series}
	{segments}
	{orientation}
	percent={stack === 'percent'}
	spacing="band"
	highlight="band"
	swatch="box"
>
	{#snippet marks(geometry)}
		{#each series as { color }, seriesIndex (seriesIndex)}
			<g fill={cssColor(color)}>
				{#each data, point}<path d={bar(geometry, seriesIndex, point)} />{/each}
			</g>
		{/each}
	{/snippet}
</AxisChart>
