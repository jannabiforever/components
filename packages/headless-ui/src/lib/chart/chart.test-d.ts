import type { CategoryKey, NumericKey } from './data.js';

type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
const check = <_ extends true>() => {};

interface Row {
	month: string;
	year: number;
	sales: number | null;
	returns?: number;
	note?: string;
	nothing: null;
	mixed: number | string;
	day: Date;
}

check<Equal<NumericKey<Row>, 'year' | 'sales' | 'returns'>>();
// A name must always be there, so `note` is out. A Date has no fixed text, so `day` is out.
check<Equal<CategoryKey<Row>, 'month' | 'year' | 'mixed'>>();
