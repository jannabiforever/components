import { createRovingGroup } from '../roving/index.js';
import {
	modes,
	rovingRules,
	type ToggleGroupMode,
	type ToggleGroupRules,
	type ToggleGroupState
} from './rules.js';

export type ToggleGroupOptions = ToggleGroupRules & {
	/** Disables every item. */
	readonly disabled?: boolean | undefined;
};

/**
 * One group of toggles. `Value` is every item it has, so a misspelled item does not compile. `Mode`
 * decides the type of `value`.
 */
export class ToggleGroupHandle<
	Value extends string,
	Mode extends ToggleGroupMode = ToggleGroupMode
> {
	/** What is on. Set it to change that. */
	value: ToggleGroupState<Value>[Mode] = $state.raw()!;
	readonly #mode: Mode;
	readonly #options: () => ToggleGroupOptions;
	/** Moves focus between the items. Used by `ToggleGroup.Item`. */
	readonly group = createRovingGroup(() => rovingRules(this.#options()));

	constructor(mode: Mode, initial: ToggleGroupState<Value>[Mode], options: () => ToggleGroupOptions) {
		this.#mode = mode;
		this.value = initial;
		this.#options = options;
	}

	get options() {
		return this.#options();
	}

	isOn(item: Value): boolean {
		return modes[this.#mode].isOn<Value>(this.value, item);
	}

	/** Does what a press on the item does, even if it is disabled. */
	press(item: Value) {
		this.value = modes[this.#mode].press<Value>(this.value, item);
	}
}

/**
 * A group where exactly one item is on. Pressing the item that is on changes nothing. Call it while
 * a component initialises.
 *
 * ```ts
 * const align = ToggleGroup.useOne<'left' | 'center' | 'right'>('left', () => ({
 *   orientation: 'horizontal', ends: 'wrap', disabledItems: 'skip'
 * }));
 * align.value; // 'left' | 'center' | 'right'
 * ```
 */
export function useOne<Value extends string>(initial: Value, options: () => ToggleGroupOptions) {
	return new ToggleGroupHandle<Value, 'one'>('one', initial, options);
}

/** Like `useOne`, but pressing the item that is on turns it off, so `value` can be `undefined`. */
export function useOptional<Value extends string>(
	initial: Value | undefined,
	options: () => ToggleGroupOptions
) {
	return new ToggleGroupHandle<Value, 'optional'>('optional', initial, options);
}

/** Like `useOne`, but each item turns on and off by itself, and `value` is an array. */
export function useMany<Value extends string>(
	initial: readonly Value[],
	options: () => ToggleGroupOptions
) {
	return new ToggleGroupHandle<Value, 'many'>('many', initial, options);
}
