import * as Headless from '@jannabiforever/headless-ui/toggle-group';

/** What the functions below pick for the rules you leave out. */
export const toggleGroupDefaults = {
	orientation: 'horizontal',
	ends: 'wrap',
	disabledItems: 'skip'
} as const satisfies Headless.ToggleGroupRules;

type Options = () => Partial<Headless.ToggleGroupOptions>;

const withDefaults = (options: Options) => () => ({ ...toggleGroupDefaults, ...options() });

/**
 * A group where exactly one item is on, such as text alignment. Call it while a component
 * initialises. Name every item in the type, so that a misspelled one does not compile.
 *
 * ```ts
 * const align = useToggleGroupOne<'left' | 'center' | 'right'>('left');
 * ```
 */
export function useToggleGroupOne<Value extends string>(
	initial: Value,
	options: Options = () => ({})
) {
	return Headless.useOne<Value>(initial, withDefaults(options));
}

/** A group where one item or none is on. Pressing the item that is on turns it off. */
export function useToggleGroupOptional<Value extends string>(
	initial?: Value | undefined,
	options: Options = () => ({})
) {
	return Headless.useOptional<Value>(initial, withDefaults(options));
}

/** A group where any number of items are on, such as bold and italic. */
export function useToggleGroupMany<Value extends string>(
	initial: readonly Value[] = [],
	options: Options = () => ({})
) {
	return Headless.useMany<Value>(initial, withDefaults(options));
}
