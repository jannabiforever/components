// No browser is opened. These run in the project's one test runner.
import { expect, test } from '@playwright/test';
import { monthGrid, weekdayOrder, weekdays } from '../src/lib/calendar/month-grid.js';
import {
	addDays,
	addMonths,
	dateIn,
	lastDay,
	monthOf,
	monthsBetween,
	parseDate,
	plainDate,
	plainMonth,
	sameDayIn
} from '../src/lib/calendar/plain-date.js';
import { pickMultiple, pickRange, pickSingle } from '../src/lib/calendar/selection.js';

test('only real days are read', () => {
	for (const text of ['2026-12-30', '2028-02-29', '0001-01-01', '9999-12-31']) {
		expect(parseDate(text)).toBe(text);
	}
	for (const text of ['', '2026-02-29', '2026-02-30', '2026-13-01', '2026-1-1', '0000-01-01', ' 2026-01-01', '2026-01-01T00:00', '12026-01-01']) {
		expect(parseDate(text), text).toBeUndefined();
	}
	expect(() => plainDate('2026-02-29')).toThrow(RangeError);
});

test('days and months are added across leap years and early years', () => {
	expect(addDays(plainDate('2028-02-28'), 2)).toBe('2028-03-01');
	expect(addDays(plainDate('0050-01-01'), -1)).toBe('0049-12-31');
	expect(addMonths(plainMonth('2026-12'), 1)).toBe('2027-01');
	expect(addMonths(plainMonth('2026-01'), -13)).toBe('2024-12');
	expect(lastDay(plainMonth('2028-02'))).toBe('2028-02-29');
	expect(sameDayIn(plainMonth('2026-02'), plainDate('2026-01-31'))).toBe('2026-02-28');
	expect(monthsBetween(plainMonth('2026-11'), plainMonth('2027-02'))).toBe(3);
	expect(() => addDays(plainDate('9999-12-31'), 1)).toThrow(RangeError);
});

test('today depends on the time zone', () => {
	const instant = new Date('2026-12-30T20:00:00Z');
	expect(dateIn('Asia/Seoul', instant)).toBe('2026-12-31');
	expect(dateIn('America/New_York', instant)).toBe('2026-12-30');
});

test('every month of 400 years has whole weeks with each of its days once', () => {
	let month = plainMonth('1900-01');
	for (let index = 0; index < 4800; index++, month = addMonths(month, 1)) {
		const weekStartsOn = weekdays[index % 7]!;
		const grid = monthGrid(month, { weekStartsOn });
		const days = grid.flatMap((week) => week.days);
		const inside = days.filter((day) => !day.outside).map((day) => day.date);
		const outside = days.filter((day) => day.outside).map((day) => day.date);
		if (
			inside.length !== Number(lastDay(month).slice(8)) ||
			new Set(inside).size !== inside.length ||
			outside.some((date) => monthOf(date) === month) ||
			grid.some((week) => new Date(week.days[0].date).getUTCDay() !== weekdays.indexOf(weekStartsOn)) ||
			grid[0]!.days.every((day) => day.outside) ||
			grid.at(-1)!.days.every((day) => day.outside)
		) {
			throw new Error(`${month} from ${weekStartsOn} is wrong`);
		}
	}
	expect(monthGrid(plainMonth('2026-02')).length).toBe(4);
	expect(monthGrid(plainMonth('2026-02'), { weeks: 'six' }).length).toBe(6);
	expect(weekdayOrder('saturday')[1]).toBe('sunday');
});

test('week numbers follow ISO 8601', () => {
	const numbers = (month: ReturnType<typeof plainMonth>) =>
		monthGrid(month, { weekStartsOn: 'monday' }).map((week) => week.number);
	expect(numbers(plainMonth('2026-12'))).toEqual([49, 50, 51, 52, 53]);
	expect(numbers(plainMonth('2027-01'))).toEqual([53, 1, 2, 3, 4]);
	expect(numbers(plainMonth('2024-12'))).toEqual([48, 49, 50, 51, 52, 1]);
});

test('a range over disabled days follows the choice', () => {
	const start = plainDate('2026-12-10');
	const end = plainDate('2026-12-20');
	const disabled = (date: string) => date === '2026-12-15';
	const started = { name: 'started', start } as const;
	expect(pickRange(started, end, { disabled, acrossDisabled: 'restart' })).toEqual({
		name: 'started',
		start: end
	});
	expect(pickRange(started, end, { disabled, acrossDisabled: 'allow' })).toEqual({
		name: 'complete',
		start,
		end
	});
});

test('single and multiple picks', () => {
	const a = plainDate('2026-12-10');
	const b = plainDate('2026-12-09');
	expect(pickSingle(a, a, 'keep')).toBe(a);
	expect(pickSingle(a, a, 'clear')).toBeUndefined();
	expect(pickMultiple([a], b)).toEqual([b, a]);
	expect(pickMultiple([b, a], b)).toEqual([a]);
});
