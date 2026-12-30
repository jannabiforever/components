<script lang="ts" generics="Row, X extends CategoryKey<Row>">
	import { numberAt, stackSeries, type CategoryKey } from '@jannabiforever/headless-ui/chart';
	import AxisChart from './AxisChart.svelte';
	import { cssColor } from './format.js';
	import LineMarks from './LineMarks.svelte';
	import type { LineChartProps } from './types.js';

	let {
		curve = 'linear',
		missing = 'gap',
		baseline = 'zero',
		dots = false,
		data,
		series,
		...rest
	}: LineChartProps<Row, X> = $props();

	const segments = $derived(
		stackSeries(
			series.map(({ key }) =>
				data.map((row) => numberAt(row, key) ?? (missing === 'zero' ? 0 : null))
			),
			'none'
		)
	);
</script>

<AxisChart
	{...rest}
	{data}
	{series}
	{segments}
	fromZero={baseline === 'zero'}
	spacing="edge"
	highlight="line"
	swatch="line"
>
	{#snippet marks(geometry, active)}
		{#each series as { color }, index (index)}
			<LineMarks
				{geometry}
				segments={segments[index]!}
				color={cssColor(color)}
				{curve}
				{missing}
				area={false}
				{dots}
				{active}
			/>
		{/each}
	{/snippet}
</AxisChart>
