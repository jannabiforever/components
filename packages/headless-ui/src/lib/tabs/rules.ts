import type { RovingRules } from '../roving/index.js';

/** Every choice that decides how tabs behave. None has a default here. */
export type TabsRules = {
	readonly orientation: 'horizontal' | 'vertical';
	/**
	 * `automatic` selects a tab as soon as an arrow key reaches it. `manual` waits for Enter, Space or
	 * a click, which suits panels that are slow to load.
	 */
	readonly activation: TabsActivation;
	readonly ends: RovingRules['ends'];
	/** Whether arrow keys pass over disabled tabs, or reach them so that people learn they exist. */
	readonly disabledTabs: RovingRules['disabledItems'];
};

export type TabsActivation = 'automatic' | 'manual';

/** `key-move` is an arrow key, Home or End. `focus` is any other focus, such as Tab or `focus()`. */
export type TabsCause = 'press' | 'key-move' | 'focus';

/** What selects a tab that is not disabled. `rules/tabs.md` is written from this. */
export const selects = {
	automatic: { press: true, 'key-move': true, focus: false },
	manual: { press: true, 'key-move': false, focus: false }
} as const satisfies Record<TabsActivation, Record<TabsCause, boolean>>;

/** How the tabs use the shared movement rules. */
export function rovingRules({ orientation, ends, disabledTabs }: TabsRules): RovingRules {
	return { axis: orientation, ends, disabledItems: disabledTabs, entry: 'current' };
}
