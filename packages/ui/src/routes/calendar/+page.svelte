<script lang="ts">
	import {
		addDays,
		dateIn,
		emptyRange,
		monthOf,
		plainDate,
		plainMonth,
		type DateRange,
		type PlainDate
	} from '@jannabiforever/headless-ui/calendar';
	import { Calendar, MultiCalendar, RangeCalendar } from '#lib/calendar/index.js';

	// Fixed, so that the tests see the same page every day.
	const today = plainDate('2026-12-30');
	const korean = { locale: 'ko-KR', today } as const;
	const english = { locale: 'en-US', today } as const;

	let single = $state<PlainDate | undefined>(plainDate('2026-12-24'));
	let range = $state<DateRange>({
		name: 'complete',
		start: plainDate('2026-12-28'),
		end: plainDate('2027-01-05')
	});
	let several = $state<readonly PlainDate[]>([plainDate('2026-12-08'), plainDate('2026-12-10')]);
	let stay = $state<DateRange>(emptyRange);

	let preset = $state<PlainDate | undefined>(today);
	let presetMonth = $state(monthOf(today));
	const presets = { 오늘: 0, 내일: 1, '3일 뒤': 3, '1주 뒤': 7, '2주 뒤': 14 };

	const booked = (date: PlainDate) => date >= '2026-12-12' && date <= '2026-12-16';
	const price = (date: PlainDate) => (booked(date) ? '' : date.endsWith('5') ? '₩12만' : '₩9만');
</script>

<h1>Calendar</h1>

<div class="demos">
	<section>
		<h2>Single</h2>
		<Calendar {...korean} aria-label="Single" bind:value={single} />
		<output data-testid="single">{single ?? 'none'}</output>
	</section>

	<section>
		<h2>Range</h2>
		<RangeCalendar {...korean} aria-label="Range" months={2} outsideDays={false} bind:value={range} />
		<output data-testid="range">{JSON.stringify(range)}</output>
	</section>

	<section>
		<h2>Several days</h2>
		<MultiCalendar {...english} aria-label="Several" bind:value={several} />
		<output data-testid="several">{several.join(' ')}</output>
	</section>

	<section>
		<h2>Month and year menus</h2>
		<Calendar
			{...korean}
			aria-label="Menus"
			caption="menus"
			min={plainDate('2020-03-10')}
			max={plainDate('2027-02-15')}
		/>
	</section>

	<section>
		<h2>Booked nights and prices</h2>
		<RangeCalendar
			{...korean}
			aria-label="Booked"
			class="large"
			month={plainMonth('2026-12')}
			disabled={booked}
			bind:value={stay}
		>
			{#snippet day({ text, date })}
				<span class="priced">{text}<small>{price(date)}</small></span>
			{/snippet}
		</RangeCalendar>
		<output data-testid="booked">{JSON.stringify(stay)}</output>
	</section>

	<section>
		<h2>Week numbers, from Monday, always six weeks</h2>
		<Calendar {...english} aria-label="Weeks" weekNumbers weekStartsOn="monday" weeks="six" />
	</section>

	<section>
		<h2>Presets</h2>
		<Calendar {...korean} aria-label="Presets" bind:value={preset} bind:month={presetMonth} />
		<div class="presets">
			{#each Object.entries(presets) as [name, days] (name)}
				<button
					onclick={() => {
						preset = addDays(today, days);
						presetMonth = monthOf(preset);
					}}>{name}</button
				>
			{/each}
		</div>
	</section>

	<section dir="rtl">
		<h2>Right to left</h2>
		<Calendar locale="ar-EG" {today} aria-label="RTL" weekStartsOn="saturday" />
	</section>

	<section>
		<h2>Time zones</h2>
		<p>
			A date has no time zone. Only “today” does:
			<code>dateIn('Asia/Seoul')</code> is {dateIn('Asia/Seoul')}, and
			<code>dateIn('America/New_York')</code> is {dateIn('America/New_York')}.
		</p>
	</section>
</div>

<style>
	.demos {
		display: flex;
		flex-wrap: wrap;
		gap: calc(var(--ui-space) * 8);
	}
	section {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: calc(var(--ui-space) * 2);
		max-width: 40rem;
	}
	h2 {
		margin: 0;
		font-size: var(--ui-text-md);
	}
	section > :global([role='group']) {
		border: 1px solid var(--ui-border);
		border-radius: var(--ui-radius-lg);
	}
	section > :global(.large) {
		--calendar-cell-size: 3rem;
	}
	.priced {
		display: grid;
	}
	small {
		font-size: 0.625rem;
		min-height: 1em;
		line-height: 1;
	}
	output {
		font-size: var(--ui-text-xs);
		color: var(--ui-muted-foreground);
	}
	.presets {
		display: flex;
		gap: calc(var(--ui-space) * 2);
	}
</style>
