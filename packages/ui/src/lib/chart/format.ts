import type { ChartColor } from './types.js';

const full = new Intl.NumberFormat('en-US');
const compact = new Intl.NumberFormat('en-US', { notation: 'compact' });
const percent = new Intl.NumberFormat('en-US', { style: 'percent' });

export const formatNumber = (value: number) => full.format(value);
export const formatPercent = (value: number) => percent.format(value);

/** One style for the whole axis: short once it reaches 10,000. */
export function axisFormat(ticks: readonly number[]): (value: number) => string {
	const largest = Math.max(...ticks.map(Math.abs));
	return (value) => (largest >= 10_000 ? compact : full).format(value);
}

export const cssColor = (color: ChartColor) =>
	typeof color === 'number' ? `var(--ui-chart-${color})` : color;

/**
 * About how wide text is at the axis size, in pixels. Measuring for real needs a browser, and the
 * server has to lay out the same chart.
 */
export function textWidth(text: string): number {
	let width = 0;
	for (const character of text) width += character.codePointAt(0)! >= 0x1100 ? 12 : 7;
	return width;
}

export function fitText(text: string, width: number): string {
	if (textWidth(text) <= width) return text;
	let fitted = '';
	for (const character of text) {
		if (textWidth(fitted + character) + 7 > width) break;
		fitted += character;
	}
	return `${fitted}…`;
}
