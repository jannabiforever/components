// Type tests. `pnpm run check` fails if a wrong use stops being an error.
import {
	emptyRange,
	nextRange,
	plainDate,
	plainMonth,
	type DateRange,
	type PlainDate
} from './index.js';

type Equal<A, B> =
	(<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
const expectSame = <A, B>(..._: Equal<A, B> extends true ? [] : [B, A]): void => {};

const day: PlainDate = plainDate('2026-12-30');
plainDate('2028-02-29');
plainMonth('2026-12');

// @ts-expect-error February never has 30 days
plainDate('2026-02-30');
// @ts-expect-error November has 30 days
plainDate('2026-11-31');
// @ts-expect-error there is no month 13
plainDate('2026-13-01');
// @ts-expect-error the month needs two digits
plainDate('2026-1-01');
// @ts-expect-error the year needs four digits
plainDate('26-01-01');
// @ts-expect-error the year must be a number
plainDate('abcd-01-01');
// @ts-expect-error unknown text goes through parseDate
plainDate('' as string);
// @ts-expect-error there is no month 0
plainMonth('2026-00');
// @ts-expect-error plain text is not a date
export const unchecked: PlainDate = '2026-12-30';
// @ts-expect-error a month is not a date
export const month: PlainDate = plainMonth('2026-12');

// The type of the next range follows the rules.
const started = nextRange(emptyRange, 'pick', day);
expectSame<typeof started, DateRange<'started'>>();
const complete = nextRange(started, 'pick', day);
expectSame<typeof complete, DateRange<'complete'>>();
const blocked = nextRange(started, 'pick:blocked', day);
expectSame<typeof blocked, DateRange<'started'>>();
const again = nextRange(complete, 'pick', day);
expectSame<typeof again, DateRange<'started'>>();

// @ts-expect-error an end without a start
export const noStart: DateRange = { name: 'complete', end: day };
// @ts-expect-error a started range has no end yet
started.end;
