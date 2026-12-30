<!-- The headless calendar with the least markup that works. The query sets it up for the tests. -->
<script lang="ts">
	import { page } from '$app/state';
	import {
		createCalendar,
		monthOf,
		parseDate,
		plainDate,
		type PlainDate
	} from '#lib/calendar/index.js';

	const query = page.url.searchParams;
	const today = plainDate('2026-12-30');
	const min = parseDate(query.get('min') ?? '');
	const max = parseDate(query.get('max') ?? '');

	const value = parseDate(query.get('value') ?? '');

	let picked = $state<PlainDate | undefined>(value);
	let month = $state(monthOf(value ?? today));
	let picks = $state(0);

	const calendar = createCalendar(() => ({
		month,
		onmonthchange: (next) => (month = next),
		months: Number(query.get('months') ?? 1),
		locale: query.get('locale') ?? 'en-US',
		today,
		min,
		max,
		disabled: (date) => date === '2026-12-25',
		mark: (date) => (date === picked ? 'selected' : 'none'),
		onpick: (date) => {
			picked = date;
			picks += 1;
		}
	}));
</script>

<div dir={query.get('dir') === 'rtl' ? 'rtl' : 'ltr'}>
	<button {...calendar.previousProps}>previous</button>
	<button {...calendar.nextProps}>next</button>
	{#each calendar.months as { month, label, weeks } (month)}
		<h2>{label}</h2>
		<table {...calendar.gridProps(label)}>
			<thead>
				<tr>
					{#each calendar.weekdays as { weekday, short, long } (weekday)}
						<th abbr={long}>{short}</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#each weeks as { days } (days[0]?.date)}
					<tr>
						{#each days as day (day.date)}<td {...calendar.dayProps(day)}>{day.text}</td>{/each}
					</tr>
				{/each}
			</tbody>
		</table>
	{/each}
</div>
<output>{picked ?? 'none'} {picks}</output>
