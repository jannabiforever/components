import type { ComponentProps } from 'svelte';
import BarChart from './BarChart.svelte';
import PieChart from './PieChart.svelte';
import RadialChart from './RadialChart.svelte';
import type { ChartColor } from './types.js';

interface Row {
	month: string;
	year: number;
	sales: number | null;
	note?: string;
}
const data: Row[] = [];
const bar = <P extends ComponentProps<typeof BarChart<Row, 'month'>>>(_: P) => {};
const base = { label: 'Sales', data, x: 'month' } as const;

bar({ ...base, series: [{ key: 'sales', label: 'Sales', color: 1 }] });
bar({ ...base, series: [], formatX: (month, row) => month.toUpperCase() + row.year });

// @ts-expect-error no such field
bar({ ...base, series: [{ key: 'sale', label: 'Sales', color: 1 }] });
// @ts-expect-error text cannot be drawn
bar({ ...base, series: [{ key: 'month', label: 'Month', color: 1 }] });
// @ts-expect-error every series says its colour
bar({ ...base, series: [{ key: 'sales', label: 'Sales' }] });
// @ts-expect-error a chart needs a name for screen readers
bar({ data, x: 'month', series: [] });
// @ts-expect-error not a stack mode
bar({ ...base, series: [], stack: 'expand' });

const note = (_: ComponentProps<typeof BarChart<Row, 'year'>>['x']) => {};
note('year');
// @ts-expect-error `note` can be missing, so it cannot name a point
note('note');

const item = { label: 'Sales', data, name: 'month', value: 'sales', valueLabel: 'Sales', color: () => 1 as const } as const;
const pie = (_: ComponentProps<typeof PieChart<Row>>) => {};
const radial = (_: ComponentProps<typeof RadialChart<Row>>) => {};
pie(item);
radial({ ...item, max: 10 });
// @ts-expect-error a ring means nothing without the value of a full circle
radial(item);

const color = (_: ChartColor) => {};
color('#257de0');
color('light-dark(#257de0, #338ced)');
// @ts-expect-error there are five tokens
color(6);
// @ts-expect-error not a CSS colour
color('chart-1');
