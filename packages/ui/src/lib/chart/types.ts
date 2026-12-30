import type {
	CategoryKey,
	ChartEscape,
	Curve,
	MissingValue,
	NumericKey,
	StackMode
} from '@jannabiforever/headless-ui/chart';
import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

type ColorFunction =
	| 'var'
	| 'rgb'
	| 'hsl'
	| 'hwb'
	| 'lab'
	| 'lch'
	| 'oklab'
	| 'oklch'
	| 'color'
	| 'color-mix'
	| 'light-dark';

/** One of the five chart tokens, or a CSS colour of your own. */
export type ChartColor = 1 | 2 | 3 | 4 | 5 | `#${string}` | `${ColorFunction}(${string})`;

export interface ChartSeries<Row> {
	/** The field to draw. It must hold numbers. */
	key: NumericKey<Row>;
	/** The name in the legend, the tooltip and the table. */
	label: string;
	/** Set on the series, not by position, so hiding one series does not recolour the others. */
	color: ChartColor;
	/** Replaces the colour swatch in the legend and the tooltip. */
	icon?: Snippet | undefined;
}

export type ChartLegendPosition = 'top' | 'bottom' | 'none';
export type ChartIndicator = 'dot' | 'line' | 'dashed' | 'none';
/** `screen-reader` hides the table from view, and `details` lets everyone open it. */
export type ChartTable = 'screen-reader' | 'details';

/** Everything known about one point, already formatted. */
export interface ChartReadout {
	/** Index into `data`. */
	index: number;
	title: string;
	entries: readonly {
		label: string;
		/** Null when the data has no number here. */
		value: string | null;
		color: ChartColor;
		icon?: Snippet | undefined;
	}[];
}

export interface ChartBaseProps extends Omit<HTMLAttributes<HTMLElement>, 'children' | 'color'> {
	/** What the chart shows. Read by screen readers, not drawn. */
	label: string;
	/** In pixels. The width follows the container. */
	height?: number | undefined;
	/** By default, a legend shows when there is more than one name to tell apart. */
	legend?: ChartLegendPosition | undefined;
	/** The mark beside each value in the tooltip. */
	indicator?: ChartIndicator | undefined;
	/** Replaces what is inside the tooltip. */
	tooltip?: Snippet<[ChartReadout]> | undefined;
	/** Shown in place of the plot when `data` is empty. */
	empty?: Snippet | undefined;
	/** What Escape does while the tooltip is open. */
	escape?: ChartEscape | undefined;
	/** The data table is always there, so no value depends on colour or on hovering. */
	table?: ChartTable | undefined;
	/** The words that open the table when `table` is `details`. */
	tableLabel?: string | undefined;
	/** Stands for a missing value in the tooltip and the table. */
	noValue?: string | undefined;
	/** By default, English digit grouping, so the server and the browser agree. */
	formatValue?: ((value: number) => string) | undefined;
}

export interface SeriesChartProps<Row, X extends CategoryKey<Row>> extends ChartBaseProps {
	data: readonly Row[];
	/** The field that names each point. Points are evenly spaced, whatever its values are. */
	x: X;
	/** Heads the column of names in the table. */
	xLabel?: string | undefined;
	formatX?: ((value: Row[X], row: Row) => string) | undefined;
	series: readonly ChartSeries<Row>[];
}

export interface AxisChartProps<Row, X extends CategoryKey<Row>> extends SeriesChartProps<Row, X> {
	/** Shows the numbers along the value axis. */
	valueAxis?: boolean | undefined;
	grid?: boolean | undefined;
}

export interface BarChartProps<Row, X extends CategoryKey<Row>> extends AxisChartProps<Row, X> {
	/** Which way the bars grow. */
	orientation?: 'vertical' | 'horizontal' | undefined;
	stack?: StackMode | undefined;
	/** Thickest a bar gets, in pixels. */
	maxBarSize?: number | undefined;
}

export interface LineChartProps<Row, X extends CategoryKey<Row>> extends AxisChartProps<Row, X> {
	curve?: Curve | undefined;
	missing?: MissingValue | undefined;
	/** Where the axis starts. `data` shows small changes, but makes them look larger than they are. */
	baseline?: 'zero' | 'data' | undefined;
	/** Marks every value, not only the active one. */
	dots?: boolean | undefined;
}

export interface AreaChartProps<Row, X extends CategoryKey<Row>> extends AxisChartProps<Row, X> {
	curve?: Curve | undefined;
	missing?: MissingValue | undefined;
	stack?: StackMode | undefined;
}

export type RadarChartProps<Row, X extends CategoryKey<Row>> = SeriesChartProps<Row, X>;

/** For charts that give each row its own shape. */
export interface ItemChartProps<Row> extends ChartBaseProps {
	data: readonly Row[];
	name: CategoryKey<Row>;
	/** Heads the column of names in the table. */
	nameLabel?: string | undefined;
	value: NumericKey<Row>;
	/** What the numbers count, such as "Visitors". */
	valueLabel: string;
	color: (row: Row) => ChartColor;
	/** Drawn in the middle. */
	center?: Snippet | undefined;
}

export interface PieChartProps<Row> extends ItemChartProps<Row> {
	/** Size of the hole, from 0 (a pie) to just under 1 (a thin ring). */
	hole?: number | undefined;
}

export interface RadialChartProps<Row> extends ItemChartProps<Row> {
	/** The value of a full circle. */
	max: number;
}
