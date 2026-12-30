import * as Headless from '@jannabiforever/headless-ui/tabs';

/** What `useTabs` picks for the rules you leave out. */
export const tabsDefaults = {
	orientation: 'horizontal',
	activation: 'automatic',
	ends: 'wrap',
	disabledItems: 'skip'
} as const satisfies Headless.TabsRules;

/**
 * Call it while a component initialises. Name every tab in the type, so that a misspelled one does
 * not compile.
 *
 * ```ts
 * const tabs = useTabs<'account' | 'password'>('account');
 * ```
 */
export function useTabs<Value extends string>(
	initial: Value,
	rules: () => Partial<Headless.TabsRules> = () => ({})
) {
	return Headless.use<Value>(initial, () => ({ ...tabsDefaults, ...rules() }));
}
