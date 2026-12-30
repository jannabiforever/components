/** Keys of `Row` that hold a number. A field that can also be null or missing counts. */
export type NumericKey<Row> = {
	[Key in keyof Row & string]-?: [NonNullable<Row[Key]>] extends [never]
		? never
		: [Row[Key]] extends [number | null | undefined]
			? Key
			: never;
}[keyof Row & string];

/** Keys of `Row` that can name a point: always a string or a number, never missing. */
export type CategoryKey<Row> = {
	[Key in keyof Row & string]-?: [Row[Key]] extends [string | number] ? Key : never;
}[keyof Row & string];

/**
 * The number to draw, or null when there is none. NaN and the infinities have no place on an
 * axis, so they count as missing.
 */
export function numberAt<Row>(row: Row, key: NumericKey<Row>): number | null {
	const value: unknown = row[key];
	return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

export function categoryAt<Row, Key extends CategoryKey<Row>>(row: Row, key: Key): Row[Key] {
	return row[key];
}
