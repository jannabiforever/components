<script lang="ts">
	import {
		AreaChart,
		BarChart,
		LineChart,
		PieChart,
		RadarChart,
		RadialChart,
		type ChartEscape,
		type ChartSeries,
		type MissingValue,
		type StackMode
	} from '#lib/chart/index.js';

	const visits = [
		{ month: 'January', desktop: 186, mobile: 80 },
		{ month: 'February', desktop: 305, mobile: 200 },
		{ month: 'March', desktop: 237, mobile: 120 },
		{ month: 'April', desktop: 73, mobile: 190 },
		{ month: 'May', desktop: 209, mobile: 130 },
		{ month: 'June', desktop: 214, mobile: 140 }
	];
	const devices: ChartSeries<(typeof visits)[number]>[] = [
		{ key: 'desktop', label: 'Desktop', color: 1 },
		{ key: 'mobile', label: 'Mobile', color: 2 }
	];

	const readings: { day: number; indoor: number | null; outdoor: number | null }[] = [
		{ day: 1, indoor: 21, outdoor: 4 },
		{ day: 2, indoor: 22, outdoor: -2 },
		{ day: 3, indoor: null, outdoor: -6 },
		{ day: 4, indoor: 20, outdoor: null },
		{ day: 5, indoor: null, outdoor: 3 },
		{ day: 6, indoor: 21, outdoor: 7 },
		{ day: 7, indoor: 23, outdoor: 9 }
	];

	const browsers = [
		{ browser: 'Chrome', visitors: 275, color: 1 },
		{ browser: 'Safari', visitors: 200, color: 2 },
		{ browser: 'Firefox', visitors: 187, color: 3 },
		{ browser: 'Edge', visitors: 173, color: 4 },
		{ browser: 'Other', visitors: 90, color: 5 }
	] as const;

	let stack = $state<StackMode>('none');
	let missing = $state<MissingValue>('gap');
	let escape = $state<ChartEscape>('cursor');
	let points = $state(6);
	let outside = $state(0);
</script>

<svelte:window onkeydown={(event) => event.key === 'Escape' && !event.defaultPrevented && outside++} />

<h1>Chart</h1>
<div class="controls">
	<label>
		Stack
		<select bind:value={stack}>
			<option>none</option><option>stacked</option><option>percent</option>
		</select>
	</label>
	<label>
		Missing values
		<select bind:value={missing}>
			<option>gap</option><option>connect</option><option>zero</option>
		</select>
	</label>
	<label>
		Escape
		<select bind:value={escape}>
			<option>cursor</option><option>cursor-and-outside</option>
		</select>
	</label>
	<label>Months <input type="number" min="0" max="6" bind:value={points} /></label>
	<output aria-label="Escapes seen outside">{outside}</output>
</div>

<div class="charts">
	<section>
		<h2>Bar</h2>
		<BarChart
			label="Visits by device"
			data={visits.slice(0, points)}
			x="month"
			xLabel="Month"
			formatX={(month) => month.slice(0, 3)}
			series={devices}
			{stack}
			{escape}
			table="details"
		>
			{#snippet empty()}No visits yet{/snippet}
		</BarChart>
	</section>
	<section>
		<h2>Horizontal bar</h2>
		<BarChart
			label="Visitors by browser"
			data={browsers}
			x="browser"
			series={[{ key: 'visitors', label: 'Visitors', color: 1 }]}
			orientation="horizontal"
		/>
	</section>
	<section>
		<h2>Line, with missing and negative values</h2>
		<LineChart
			label="Temperature by day"
			data={readings}
			x="day"
			xLabel="Day"
			formatX={(day) => `Day ${day}`}
			formatValue={(value) => `${value}°`}
			series={[
				{ key: 'indoor', label: 'Indoor', color: 1 },
				{ key: 'outdoor', label: 'Outdoor', color: 2 }
			]}
			curve="smooth"
			{missing}
			indicator="line"
		/>
	</section>
	<section>
		<h2>Area</h2>
		<AreaChart label="Visits as areas" data={visits} x="month" series={devices} curve="smooth" {stack} />
	</section>
	<section>
		<h2>Pie</h2>
		<PieChart
			label="Share of visitors by browser"
			data={browsers}
			name="browser"
			value="visitors"
			valueLabel="Visitors"
			color={(row) => row.color}
			hole={0.6}
		>
			{#snippet center()}<strong class="total">925</strong>Visitors{/snippet}
		</PieChart>
	</section>
	<section>
		<h2>Radar</h2>
		<RadarChart label="Visits around the year" data={visits} x="month" series={devices} />
	</section>
	<section>
		<h2>Radial</h2>
		<RadialChart
			label="Visitors by browser against the goal"
			data={browsers}
			name="browser"
			value="visitors"
			valueLabel="Visitors"
			max={300}
			color={(row) => row.color}
		/>
	</section>
</div>

<style>
	.controls {
		display: flex;
		flex-wrap: wrap;
		gap: calc(var(--ui-space) * 4);
	}
	.charts {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(24rem, 100%), 1fr));
		gap: calc(var(--ui-space) * 8);
	}
	section {
		min-width: 0;
	}
	h2 {
		font-size: var(--ui-text-md);
	}
	.total {
		display: block;
		font-size: var(--ui-text-xl);
	}
</style>
