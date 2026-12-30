<script lang="ts" generics="Row">
	import { arcPath, numberAt, onCircle, pieTurns, toPolar } from '@jannabiforever/headless-ui/chart';
	import ItemChart from './ItemChart.svelte';
	import type { PieChartProps } from './types.js';

	let { hole = 0, data, value, ...rest }: PieChartProps<Row> = $props();

	const share = $derived(Math.min(0.95, Math.max(0, hole)));
	const turns = $derived(pieTurns(data.map((row) => numberAt(row, value))));
</script>

<ItemChart
	{...rest}
	{data}
	{value}
	locate={({ center, radius }, position) => {
		const polar = toPolar(center, position);
		if (polar.radius > radius || polar.radius < radius * share) return null;
		const index = turns.findIndex(({ from, to }) => polar.turn >= from && polar.turn < to);
		return index === -1 ? null : index;
	}}
	anchor={({ center, radius }, index) => {
		const { from, to } = turns[index]!;
		return onCircle(center, (radius * (1 + share)) / 2, (from + to) / 2);
	}}
>
	{#snippet marks({ center, radius }, colors, active)}
		{#each turns as { from, to }, index (index)}
			<path
				data-active={index === active}
				fill={colors[index]}
				d={arcPath(center, radius * share, index === active ? radius + 6 : radius, from, to)}
			/>
		{/each}
	{/snippet}
</ItemChart>

<style>
	/* A gap in the surface colour, so that neighbours stay apart without relying on hue. */
	path {
		stroke: var(--ui-background);
		stroke-width: 2;
		stroke-linejoin: round;
	}
</style>
