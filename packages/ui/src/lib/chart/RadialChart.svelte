<script lang="ts" generics="Row">
	import { arcPath, numberAt, onCircle, toPolar } from '@jannabiforever/headless-ui/chart';
	import ItemChart from './ItemChart.svelte';
	import type { RadialChartProps } from './types.js';

	let { max, data, value, ...rest }: RadialChartProps<Row> = $props();

	/** The rings share the outer part of the circle. The rest is for `center`. */
	const hole = 0.35;
	const gap = 4;

	function ring(radius: number, index: number) {
		const step = Math.min(28, (radius * (1 - hole)) / data.length);
		const outer = radius - index * step;
		return { step, outer, inner: outer - Math.max(1, step - gap) };
	}
	const share = (row: Row) => Math.min(1, Math.max(0, (numberAt(row, value) ?? 0) / max));
</script>

<ItemChart
	{...rest}
	{data}
	{value}
	locate={({ center, radius }, position) => {
		const index = Math.floor((radius - toPolar(center, position).radius) / ring(radius, 0).step);
		return index >= 0 && index < data.length ? index : null;
	}}
	anchor={({ center, radius }, index) => {
		const { inner, outer } = ring(radius, index);
		return onCircle(center, (inner + outer) / 2, share(data[index]!) / 2);
	}}
>
	{#snippet marks({ center, radius }, colors, active)}
		{#each data.map((row, index) => ({ row, ...ring(radius, index) })) as { row, inner, outer }, index (index)}
			<path class="track" data-active={index === active} d={arcPath(center, inner, outer, 0, 1)} />
			<path fill={colors[index]} d={arcPath(center, inner, outer, 0, share(row))} />
		{/each}
	{/snippet}
</ItemChart>

<style>
	.track {
		fill: var(--ui-muted);
	}
	.track[data-active='true'] {
		fill: var(--ui-border);
	}
</style>
