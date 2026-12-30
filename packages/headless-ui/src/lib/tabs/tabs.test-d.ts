// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { Snippet } from 'svelte';
import Panel from './Panel.svelte';
import type { TabsRules } from './rules.js';
import { useTabs } from './tabs.svelte.js';
import Trigger from './Trigger.svelte';

declare const children: Snippet;
declare const internals: Parameters<typeof Trigger>[0];
declare const rules: () => TabsRules;

export function wrong() {
	const tabs = useTabs<'account' | 'password'>('account', rules);
	tabs.value = 'password';
	// @ts-expect-error not a tab
	tabs.value = 'pasword';
	// @ts-expect-error not a tab
	useTabs<'account' | 'password'>('settings', rules);

	// The compiler checks markup the same way.
	Trigger(internals, { of: tabs, value: 'password' });
	// @ts-expect-error not a tab
	Trigger(internals, { of: tabs, value: 'pasword' });
	// @ts-expect-error the tab order belongs to the group
	Trigger(internals, { of: tabs, value: 'account', tabindex: 0 });

	Panel(internals, { of: tabs, value: 'account', inactive: 'keep', children });
	// @ts-expect-error losing the content's state must be a stated choice
	Panel(internals, { of: tabs, value: 'account', children });
	// @ts-expect-error not a tab
	Panel(internals, { of: tabs, value: 'pasword', inactive: 'keep', children });

	// @ts-expect-error every rule must be stated
	useTabs<'account'>('account', () => ({ orientation: 'horizontal', activation: 'automatic' }));
}
