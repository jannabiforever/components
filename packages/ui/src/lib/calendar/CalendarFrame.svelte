<!-- The look shared by Calendar, MultiCalendar and RangeCalendar. -->
<script lang="ts">
	import { createCalendar, monthOf } from '@jannabiforever/headless-ui/calendar';
	import { untrack } from 'svelte';
	import { Icon } from '../icon/index.js';
	import type { CalendarFrameProps } from './types.js';

	let {
		month = $bindable(),
		selected,
		mark,
		onpick,
		multiselectable,
		locale,
		today,
		min,
		max,
		disabled,
		months,
		weekStartsOn,
		weeks,
		caption = 'label',
		outsideDays = true,
		weekNumbers = false,
		cellSize,
		day: dayContent,
		class: className,
		...rest
	}: CalendarFrameProps = $props();

	// Read once. Following the selection would move the months while someone is picking.
	const firstMonth = untrack(() => monthOf(selected ?? today));

	const calendar = createCalendar(() => ({
		month: month ?? firstMonth,
		onmonthchange: (next) => (month = next),
		mark,
		onpick,
		multiselectable,
		locale,
		today,
		min,
		max,
		disabled,
		months,
		weekStartsOn,
		weeks
	}));
</script>

<div role="group" {...rest} class={['calendar', className]} style:--_cell={cellSize}>
	<div class="steps">
		<button {...calendar.previousProps} class="step"><Icon name="chevron-left" /></button>
		<button {...calendar.nextProps} class="step"><Icon name="chevron-right" /></button>
	</div>
	{#each calendar.months as { month: shown, label, weeks: rows }, index (index)}
		<div class="month">
			{#if caption === 'menus' && index === 0}
				<div class="caption">
					<select
						aria-label={calendar.names.year}
						value={calendar.yearChoices.find((choice) => choice.month.startsWith(shown.slice(0, 4)))
							?.month}
						onchange={({ currentTarget }) => {
							const choice = calendar.yearChoices[currentTarget.selectedIndex];
							if (choice) calendar.show(choice.month);
						}}
					>
						{#each calendar.yearChoices as choice (choice.month)}
							<option value={choice.month}>{choice.label}</option>
						{/each}
					</select>
					<select
						aria-label={calendar.names.month}
						value={shown}
						onchange={({ currentTarget }) => {
							const choice = calendar.monthChoices[currentTarget.selectedIndex];
							if (choice) calendar.show(choice.month);
						}}
					>
						{#each calendar.monthChoices as choice (choice.month)}
							<option value={choice.month} disabled={choice.disabled}>{choice.label}</option>
						{/each}
					</select>
				</div>
			{:else}
				<div class="caption" aria-live="polite">{label}</div>
			{/if}
			<table {...calendar.gridProps(label)}>
				<thead>
					<tr>
						{#if weekNumbers}<th class="number" scope="col" aria-label={calendar.names.week}></th>{/if}
						{#each calendar.weekdays as { weekday, short, long } (weekday)}
							<th scope="col" abbr={long} aria-label={long}>{short}</th>
						{/each}
					</tr>
				</thead>
				<tbody>
					{#each rows as { number, days } (days[0]?.date)}
						<tr>
							{#if weekNumbers}<th class="number" scope="row">{number}</th>{/if}
							{#each days as day (day.date)}
								{#if day.outside && !outsideDays}
									<td></td>
								{:else}
									<td {...calendar.dayProps(day)} class="day">
										{#if dayContent}{@render dayContent(day)}{:else}{day.text}{/if}
									</td>
								{/if}
							{/each}
						</tr>
					{/each}
				</tbody>
			</table>
		</div>
	{/each}
</div>

<style>
	.calendar {
		--_cell: var(--ui-control-sm);
		position: relative;
		display: inline-flex;
		flex-wrap: wrap;
		gap: calc(var(--ui-space) * 4);
		padding: calc(var(--ui-space) * 3);
		background: var(--ui-background);
		color: var(--ui-foreground);
		font-size: var(--ui-text-sm);
	}

	.steps {
		position: absolute;
		inset-block-start: calc(var(--ui-space) * 3);
		inset-inline: calc(var(--ui-space) * 3);
		display: flex;
		justify-content: space-between;
		/* It lies over the captions, so only its buttons take the pointer. */
		pointer-events: none;
	}
	.step {
		pointer-events: auto;
		display: inline-grid;
		place-items: center;
		width: var(--ui-control-sm);
		height: var(--ui-control-sm);
		padding: 0;
		border: 0;
		border-radius: var(--ui-radius-md);
		background: transparent;
		color: inherit;
		font-size: var(--ui-text-md);
		transition: background-color var(--ui-duration) var(--ui-ease);
	}
	.step:dir(rtl) {
		transform: scaleX(-1);
	}
	.step[aria-disabled='true'] {
		opacity: 0.5;
	}
	.step:not([aria-disabled='true']):hover {
		background: var(--ui-accent);
		color: var(--ui-accent-foreground);
	}

	.caption {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--ui-space);
		height: var(--ui-control-sm);
		padding-inline: var(--ui-control-sm);
		font-weight: 500;
	}
	select {
		padding: var(--ui-space);
		border: 1px solid var(--ui-input);
		border-radius: var(--ui-radius-md);
		background: var(--ui-background);
		color: inherit;
		font: inherit;
	}

	table {
		margin-block-start: calc(var(--ui-space) * 2);
		border-spacing: 0 calc(var(--ui-space) * 1);
	}
	th,
	td {
		box-sizing: border-box;
		min-width: var(--_cell);
		height: var(--_cell);
		padding: 0;
		text-align: center;
		font-weight: 400;
	}
	th {
		/* Some languages have no short weekday names, and the full ones would touch. */
		padding-inline: calc(var(--ui-space) / 2);
		color: var(--ui-muted-foreground);
		font-size: var(--ui-text-xs);
	}

	.day {
		border-radius: var(--ui-radius-md);
		cursor: pointer;
		user-select: none;
		font-variant-numeric: tabular-nums;
	}
	.day[data-outside] {
		color: var(--ui-muted-foreground);
	}
	.day[aria-current='date'],
	.day[data-mark='range-middle'],
	.day:not([aria-disabled='true']):hover {
		background: var(--ui-accent);
		color: var(--ui-accent-foreground);
	}
	.day[data-mark='range-middle'] {
		border-radius: 0;
	}
	.day[data-mark='selected'],
	.day[data-mark='range-only'],
	.day[data-mark='range-start'],
	.day[data-mark='range-end'] {
		background: var(--ui-primary);
		color: var(--ui-primary-foreground);
	}
	.day[data-mark='range-start'] {
		border-start-end-radius: 0;
		border-end-end-radius: 0;
	}
	.day[data-mark='range-end'] {
		border-start-start-radius: 0;
		border-end-start-radius: 0;
	}
	.day[aria-disabled='true'] {
		cursor: default;
		opacity: 0.5;
	}

	.day:focus-visible,
	.step:focus-visible,
	select:focus-visible {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}
	.day:focus-visible {
		position: relative;
	}
</style>
