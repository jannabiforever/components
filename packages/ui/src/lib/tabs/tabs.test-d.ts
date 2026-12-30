// Type tests. `pnpm check` fails if a wrong use below stops being an error.
import type { Snippet } from 'svelte';
import TabsContent from './TabsContent.svelte';
import TabsList from './TabsList.svelte';
import TabsTrigger from './TabsTrigger.svelte';
import { useTabs } from './use-tabs.js';

declare const children: Snippet;
declare const internals: Parameters<typeof TabsList>[0];

export function wrong() {
	const tabs = useTabs<'account' | 'password'>('account');
	TabsList(internals, { of: tabs, variant: 'line' });
	TabsTrigger(internals, { of: tabs, value: 'password' });
	TabsContent(internals, { of: tabs, value: 'password', children });

	// @ts-expect-error not a variant
	TabsList(internals, { of: tabs, variant: 'underline' });
	// @ts-expect-error not a tab
	TabsTrigger(internals, { of: tabs, value: 'pasword' });
	// @ts-expect-error not a tab
	TabsContent(internals, { of: tabs, value: 'pasword', children });
	// @ts-expect-error not a rule
	useTabs('a', () => ({ orientation: 'diagonal' }));
}
