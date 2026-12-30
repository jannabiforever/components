<script module lang="ts">
	import type { Point } from '@jannabiforever/headless-ui/chart';

	export interface CircleGeometry {
		readonly center: Point;
		readonly radius: number;
	}
</script>

<script lang="ts" generics="Row">
	import { categoryAt, numberAt } from '@jannabiforever/headless-ui/chart';
	import type { Snippet } from 'svelte';
	import ChartFrame from './ChartFrame.svelte';
	import { cssColor, formatNumber } from './format.js';
	import type { ItemChartProps } from './types.js';

	interface Props extends ItemChartProps<Row> {
		locate: (geometry: CircleGeometry, position: Point) => number | null;
		anchor: (geometry: CircleGeometry, index: number) => Point;
		marks: Snippet<[CircleGeometry, colors: readonly string[], active: number | null]>;
	}

	let {
		data,
		name,
		nameLabel,
		value,
		valueLabel,
		color,
		center: middle,
		formatValue = formatNumber,
		height = 240,
		locate,
		anchor,
		marks,
		...rest
	}: Props = $props();

	let measured = $state(0);
	const width = $derived(measured || 640);
	const geometry = $derived({
		center: { x: width / 2, y: height / 2 },
		radius: Math.max(1, Math.min(width, height) / 2 - 8)
	});
	const items = $derived(
		data.map((row) => ({ label: String(categoryAt(row, name)), color: color(row) }))
	);
	const colors = $derived(items.map((item) => cssColor(item.color)));
</script>

<ChartFrame
	{...rest}
	{height}
	bind:width={() => width, (next) => (measured = next)}
	count={data.length}
	axis="circular"
	locate={(position) => locate(geometry, position)}
	anchor={(index) => anchor(geometry, index)}
	readout={(index) => {
		const item = items[index]!;
		const number = numberAt(data[index]!, value);
		return {
			index,
			title: item.label,
			entries: [
				{ label: valueLabel, color: item.color, value: number === null ? null : formatValue(number) }
			]
		};
	}}
	names={items}
	swatch="box"
	columns={[nameLabel, valueLabel]}
	overlay={middle}
>
	{#snippet plot(active)}{@render marks(geometry, colors, active)}{/snippet}
</ChartFrame>
