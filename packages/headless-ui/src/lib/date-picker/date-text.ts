import { parseDate, plainDate, toUTC, type PlainDate } from '../calendar/plain-date.js';

/** Writes days the way people in a locale do, and reads them back. */
export interface DateText {
	format(date: PlainDate): string;
	/** One day is written once, not twice. */
	formatRange(start: PlainDate, end: PlainDate): string;
	/**
	 * The day in a text, or `undefined` if it is not certain which day is meant. See RULES.md for what
	 * it reads. It always reads what `format` writes.
	 */
	parse(text: string): PlainDate | undefined;
}

export function dateText(locale: string): DateText {
	// The calendar grid is Gregorian, so the text must be too, even where the locale has another one.
	const formatter = (options: Intl.DateTimeFormatOptions) =>
		new Intl.DateTimeFormat(locale, { ...options, calendar: 'gregory', timeZone: 'UTC' });
	const long = formatter({ dateStyle: 'long' });

	const digits = new Map(
		Array.from({ length: 10 }, (_, digit) => [
			new Intl.NumberFormat(locale, { useGrouping: false }).format(digit),
			String(digit)
		])
	);
	/** Case, width, invisible direction marks and the digits of the locale make no difference. */
	const plain = (text: string) =>
		Array.from(text.normalize('NFKC').toLocaleLowerCase(locale).replace(/\p{Cf}/gu, ''))
			.map((character) => digits.get(character) ?? character)
			.join('');

	const months = monthNames(formatter, plain);
	const order = numericOrder(formatter);

	return {
		format: (date) => long.format(toUTC(date)),
		formatRange: (start, end) => long.formatRange(toUTC(start), toUTC(end)),
		parse(input) {
			const text = plain(input).trim();
			if (/^\d{8}$/.test(text)) return toDate(text.slice(0, 4), text.slice(4, 6), text.slice(6));

			const numbers = text.match(/\d+/g) ?? [];
			const named = months.find(({ pattern }) => pattern.test(text));
			if (named) {
				const [a, b, ...more] = numbers;
				if (!a || !b || more.length) return undefined;
				return a.length === 4 ? toDate(a, named.month, b) : toDate(b, named.month, a);
			}
			const [a, b, c, ...more] = numbers;
			if (!a || !b || !c || more.length) return undefined;
			if (a.length === 4) return toDate(a, b, c);
			return order === 'month-day' ? toDate(c, a, b) : toDate(c, b, a);
		}
	};
}

/** A year needs four digits: `12/30/26` could be 1926 as well. */
const toDate = (year: string, month: string, day: string) =>
	month.length <= 2 && day.length <= 2
		? parseDate(`${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`)
		: undefined;

type Formatter = (options: Intl.DateTimeFormatOptions) => Intl.DateTimeFormat;

/** Long and short names, longest first. A name with a number in it, such as `12월`, is left out. */
function monthNames(formatter: Formatter, plain: (text: string) => string) {
	// Many languages change the name of a month when it stands next to a day.
	const formats = (['long', 'short'] as const).flatMap((month) => [
		formatter({ month }),
		formatter({ month, day: 'numeric', year: 'numeric' })
	]);
	return Array.from({ length: 12 }, (_, index) => String(index + 1).padStart(2, '0'))
		.flatMap((month) => {
			const date = new Date(`2026-${month}-01T00:00:00Z`);
			return formats.map((format) => {
				const part = format.formatToParts(date).find(({ type }) => type === 'month');
				return { month, name: plain(part?.value ?? '').replace(/\.$/, '') };
			});
		})
		.filter(({ name }) => name !== '' && !/\d/.test(name))
		.sort((a, b) => b.name.length - a.name.length)
		.map(({ month, name }) => ({
			month,
			// A whole word, so that "mar" is not found in "market". Hebrew joins "in" (ב) to the name.
			pattern: new RegExp(`(?<![\\p{L}\\p{M}])ב?${escape(name)}(?![\\p{L}\\p{M}])`, 'u')
		}));
}

const escape = (text: string) => text.replace(/[\\^$.*+?()[\]{}|/-]/g, '\\$&');

function numericOrder(formatter: Formatter): 'month-day' | 'day-month' {
	const types = formatter({ year: 'numeric', month: 'numeric', day: 'numeric' })
		.formatToParts(toUTC(plainDate('2026-12-30')))
		.map(({ type }) => type);
	return types.indexOf('month') < types.indexOf('day') ? 'month-day' : 'day-month';
}
