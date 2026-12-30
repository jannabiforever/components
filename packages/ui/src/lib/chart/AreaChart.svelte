<script lang="ts" generics="Row, X extends CategoryKey<Row>">
	import { numberAt, stackSeries, type CategoryKey } from '@jannabiforever/headless-ui/chart';
	import AxisChart from './AxisChart.svelte';
	import { cssColor } from './format.js';
	import LineMarks from './LineMarks.svelte';
	import type { AreaChartProps } from './types.js';

	let {
		curve = 'linear',
		missing = 'gap',
		stack = 'none',
		data,
		series,
		...rest
	}: AreaChartProps<Row, X> = $props();

	const segments = $derived(
		stackSeries(
			series.map(({ key }) =>
				data.map((row) => numberAt(row, key) ?? (missing === 'zero' ? 0 : null))
			),
			stack
		)
	);
</script>

<AxisChart
	{...rest}
	{data}
	{series}
	{segments}
	percent={stack === 'percent'}
	spacing="edge"
	highlight="line"
	swatch="box"
>
	{#snippet marks(geometry, active)}
		{#each series as { color }, index (index)}
			<LineMarks
				{geometry}
				segments={segments[index]!}
				color={cssColor(color)}
				{curve}
				{missing}
				area
				dots={false}
				{active}
			/>
		{/each}
	{/snippet}
</AxisChart>
