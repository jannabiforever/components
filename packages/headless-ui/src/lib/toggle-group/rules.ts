import type { RovingRules } from '../roving/index.js';

/** Every choice that decides how the keyboard moves through the group. None has a default here. */
export type ToggleGroupRules = {
	/** The arrow keys that move: left and right, or up and down. */
	readonly orientation: 'horizontal' | 'vertical';
	readonly ends: RovingRules['ends'];
	/** Whether arrow keys pass over disabled items, or reach them so that people learn they exist. */
	readonly disabledItems: RovingRules['disabledItems'];
};

/** How many items can be on, and the type that holds them. */
export type ToggleGroupState<Value extends string> = {
	/** Always exactly one. */
	one: Value;
	/** One or none. */
	optional: Value | undefined;
	/** Any number, in the order they were turned on. */
	many: readonly Value[];
};

export type ToggleGroupMode = keyof ToggleGroupState<string>;

type ModeRules = {
	readonly [Mode in ToggleGroupMode]: {
		readonly isOn: <Value extends string>(
			state: ToggleGroupState<Value>[Mode],
			item: Value
		) => boolean;
		/** The state after a press on `item`. */
		readonly press: <Value extends string>(
			state: ToggleGroupState<Value>[Mode],
			item: Value
		) => ToggleGroupState<Value>[Mode];
	};
};

/**
 * What a press on an item that is not disabled does. Only a press changes the state: moving with the
 * arrow keys never does. `rules/toggle-group.md` is written by running these.
 */
export const modes: ModeRules = {
	one: {
		isOn: (state, item) => state === item,
		press: (_, item) => item
	},
	optional: {
		isOn: (state, item) => state === item,
		press: (state, item) => (state === item ? undefined : item)
	},
	many: {
		isOn: (state, item) => state.includes(item),
		press: (state, item) =>
			state.includes(item) ? state.filter((other) => other !== item) : [...state, item]
	}
};

/** How the group uses the shared movement rules. */
export function rovingRules({ orientation, ends, disabledItems }: ToggleGroupRules): RovingRules {
	return { axis: orientation, ends, disabledItems, entry: 'last-focused' };
}
