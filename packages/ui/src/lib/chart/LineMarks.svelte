<script lang="ts">
	import {
		areaPath,
		linePath,
		lineRuns,
		type Curve,
		type MissingValue,
		type Segment
	} from '@jannabiforever/headless-ui/chart';
	import type { AxisGeometry } from './AxisChart.svelte';

	interface Props {
		geometry: AxisGeometry;
		segments: readonly (Segment | null)[];
		color: string;
		curve: Curve;
		missing: MissingValue;
		area: boolean;
		dots: boolean;
		active: number | null;
	}
	let { geometry, segments, color, curve, missing, area, dots, active }: Props = $props();

	const points = $derived(
		segments.map(
			(segment, index) =>
				segment && {
					index,
					x: geometry.main(index),
					y: geometry.cross(segment.to),
					base: geometry.cross(segment.from)
				}
		)
	);
	const runs = $derived(lineRuns(points, missing === 'connect' ? 'connect' : 'gap'));
	// A value between two missing ones has no line to show it.
	const alone = $derived(new Set(runs.filter((run) => run.length === 1).map(([point]) => point!.index)));
</script>

<g style:--_color={color}>
	{#each runs as run, index (index)}
		{#if area}<path class="area" d={areaPath(run, curve)} />{/if}
		<path class="line" d={linePath(run, curve)} />
	{/each}
	{#each points as point, index (index)}
		{#if point && (dots || index === active || alone.has(index))}
			<circle cx={point.x} cy={point.y} r="4" />
		{/if}
	{/each}
</g>

<style>
	.area {
		fill: var(--_color);
		fill-opacity: 0.15;
	}
	.line {
		fill: none;
		stroke: var(--_color);
		stroke-width: 2;
		stroke-linecap: round;
		stroke-linejoin: round;
	}
	/* The ring keeps a dot readable where it crosses another line. */
	circle {
		fill: var(--_color);
		stroke: var(--ui-background);
		stroke-width: 2;
		paint-order: stroke;
	}
</style>
