import * as Headless from '@jannabiforever/headless-ui/navigation-menu';

/** What `useNavigationMenu` picks for the rules you leave out. */
export const navigationMenuDefaults = {
	opens: { on: 'hover', openDelay: 200, closeDelay: 300, skipDelayFor: 300 },
	ends: 'stop',
	outsideClick: 'close',
	linkClick: 'close'
} as const satisfies Headless.NavigationMenuRules;

/**
 * Call it while a component initialises. Name every panel in the type, so that a misspelled one does
 * not compile.
 *
 * ```ts
 * const menu = useNavigationMenu<'products' | 'company'>();
 * ```
 */
export function useNavigationMenu<Value extends string>(rules: Partial<Headless.NavigationMenuRules> = {}) {
	return Headless.use<Value>({ ...navigationMenuDefaults, ...rules });
}
