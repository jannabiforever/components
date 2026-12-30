<script lang="ts">
	import {
		addDays,
		plainDate,
		plainMonth,
		type PlainDate
	} from '@jannabiforever/headless-ui/calendar';
	import { Button } from '#lib/button/index.js';
	import {
		DateInput,
		DatePicker,
		DateRangePicker,
		type DateProblem,
		type PickedRange
	} from '#lib/date-picker/index.js';
	import { DialogContent, DialogTitle, useDialog } from '#lib/dialog/index.js';
	import { Field, FieldDescription, FieldError, FieldLabel } from '#lib/field/index.js';

	// Fixed, so that the tests see the same page every day.
	const today = plainDate('2026-12-30');
	const korean = { locale: 'ko-KR', today } as const;
	const english = { locale: 'en-US', today } as const;

	let basic = $state<PlainDate>();
	let range = $state<PickedRange>({
		name: 'complete',
		start: plainDate('2026-12-20'),
		end: plainDate('2027-01-09')
	});
	let birth = $state<PlainDate>();
	let typed = $state<PlainDate | undefined>(plainDate('2026-12-24'));
	let problem = $state<DateProblem>();
	let words = $state<PlainDate>();
	let day = $state<PlainDate | undefined>(today);
	let time = $state('10:30');
	let submitted = $state('');

	const messages = {
		unreadable: '날짜로 읽을 수 없어요. 예: 2026-12-30',
		'before-min': '2026년 12월 1일부터 고를 수 있어요.',
		'after-max': '2027년 12월 31일까지 고를 수 있어요.',
		unavailable: '크리스마스에는 쉬어요.'
	};
	const dayWords = new Map([
		['오늘', 0],
		['내일', 1],
		['모레', 2],
		['다음 주', 7]
	]);
	function parseWords(text: string) {
		const days = dayWords.get(text.trim());
		return days === undefined ? undefined : addDays(today, days);
	}

	const dialog = useDialog();
</script>

<div class="demos">
	<section>
		<h2>Basic</h2>
		<DatePicker {...korean} placeholder="날짜 선택" bind:value={basic} />
		<output data-testid="basic">{basic ?? 'none'}</output>
	</section>

	<section>
		<h2>Range</h2>
		<DateRangePicker {...english} placeholder="Pick dates" id="range" bind:value={range} />
		<output data-testid="range">{JSON.stringify(range)}</output>
	</section>

	<section>
		<Field>
			<FieldLabel>생년월일</FieldLabel>
			<DatePicker
				{...korean}
				placeholder="날짜 선택"
				caption="menus"
				min={plainDate('1926-01-01')}
				max={today}
				month={plainMonth('2000-01')}
				bind:value={birth}
			/>
		</Field>
		<output data-testid="birth">{birth ?? 'none'}</output>
	</section>

	<section>
		<Field invalid={problem && [messages[problem]]}>
			<FieldLabel>구독 시작일</FieldLabel>
			<DateInput
				{...korean}
				calendarLabel="달력 열기"
				min={plainDate('2026-12-01')}
				max={plainDate('2027-12-31')}
				unavailable={(date) => date === '2026-12-25'}
				{messages}
				onproblemchange={(next) => (problem = next)}
				bind:value={typed}
			/>
			<FieldError />
		</Field>
		<output data-testid="typed">{typed ?? 'none'}</output>
		<button onclick={() => (typed = today)}>오늘로</button>
	</section>

	<section>
		<Field>
			<FieldLabel>말로 쓰기</FieldLabel>
			<DateInput
				{...korean}
				calendarLabel="달력 열기 (말로 쓰기)"
				placeholder="내일"
				parse={parseWords}
				{messages}
				bind:value={words}
			/>
			<FieldDescription>오늘, 내일, 모레, 다음 주도 읽어요.</FieldDescription>
		</Field>
		<output data-testid="words">{words ?? 'none'}</output>
	</section>

	<section>
		<h2>Date and time</h2>
		<div class="row">
			<Field>
				<FieldLabel>날짜</FieldLabel>
				<DatePicker {...korean} placeholder="날짜 선택" bind:value={day} />
			</Field>
			<label class="time">시간 <input type="time" bind:value={time} /></label>
		</div>
		<output data-testid="time">{day}T{time}</output>
	</section>

	<section dir="rtl" lang="ar">
		<Field>
			<FieldLabel>التاريخ</FieldLabel>
			<DatePicker
				locale="ar-EG"
				{today}
				placeholder="اختر تاريخًا"
				weekStartsOn="saturday"
				value={today}
			/>
		</Field>
	</section>

	<section>
		<h2>In a form</h2>
		<form
			onsubmit={(event) => {
				event.preventDefault();
				submitted = new URLSearchParams(
					[...new FormData(event.currentTarget)].map(([key, value]) => [key, String(value)])
				).toString();
			}}
		>
			<DatePicker {...english} placeholder="Due" name="due" value={plainDate('2026-12-31')} />
			<DateRangePicker {...english} placeholder="Stay" names={{ start: 'from', end: 'to' }} />
			<DateInput
				{...english}
				aria-label="Start"
				calendarLabel="Open start calendar"
				name="start"
				value={plainDate('2026-12-24')}
				{messages}
			/>
			<div class="row"><button>Submit</button><button type="reset">Reset</button></div>
		</form>
		<output data-testid="submitted">{submitted}</output>
	</section>

	<section>
		<h2>Stays open, disabled, in a dialog</h2>
		<DatePicker {...english} placeholder="Stays open" afterPick="stay" repick="clear" />
		<DatePicker {...english} placeholder="Disabled" disabled />
		<Button variant="secondary" onclick={() => dialog.open()}>Open dialog</Button>
	</section>
</div>

<DialogContent of={dialog} closeLabel="Close">
	{#snippet children()}
		<DialogTitle>Move the meeting</DialogTitle>
		<DatePicker {...english} placeholder="New date" />
	{/snippet}
</DialogContent>

<style>
	.demos {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(18rem, 1fr));
		gap: calc(var(--ui-space) * 8);
	}
	section,
	form {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: calc(var(--ui-space) * 2);
	}
	h2 {
		margin: 0;
		font-size: var(--ui-text-md);
	}
	.row {
		display: flex;
		align-items: flex-end;
		gap: calc(var(--ui-space) * 2);
	}
	.time {
		display: grid;
		gap: calc(var(--ui-space) * 2);
		font-size: var(--ui-text-sm);
		font-weight: 500;
	}
	.time input {
		box-sizing: border-box;
		height: var(--ui-control-md);
		padding-inline: calc(var(--ui-space) * 2);
		border: 1px solid var(--ui-input);
		border-radius: var(--ui-radius-md);
		background: var(--ui-background);
		color: inherit;
		font: inherit;
	}
	output {
		font-size: var(--ui-text-xs);
		color: var(--ui-muted-foreground);
	}
</style>
