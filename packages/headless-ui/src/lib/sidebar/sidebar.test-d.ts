// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { SidebarHandle, SidebarOptions, SidebarState } from './index.js';
import { sidebarRules, type SidebarRules } from './rules.js';

const options = {
	label: 'Main',
	collapse: 'icon',
	shortcut: 'Mod+b',
	follow: 'close',
	narrow: 'width < 48rem'
} satisfies SidebarOptions;

({
	...options,
	onstatechange(state, cause) {
		if (state.screen === 'wide') state.view satisfies 'expanded' | 'collapsed';
		else state.view satisfies 'open' | 'closed';
		// @ts-expect-error the app knows what it did itself
		void (cause === 'app:toggle');
	}
}) satisfies SidebarOptions;
({ ...options, shortcut: null }) satisfies SidebarOptions;

const { shortcut: _, ...silent } = options;
// @ts-expect-error a page-wide shortcut must be chosen or turned off
silent satisfies SidebarOptions;
// @ts-expect-error the browser closes the tab
({ ...options, shortcut: 'Mod+w' }) satisfies SidebarOptions;
// @ts-expect-error it copies
({ ...options, shortcut: 'Mod+c' }) satisfies SidebarOptions;

// @ts-expect-error a wide screen has no sheet
({ screen: 'wide', view: 'open' }) satisfies SidebarState;
// @ts-expect-error a narrow screen remembers the wide view
({ screen: 'narrow', view: 'open' }) satisfies SidebarState;

export function wrong(sidebar: SidebarHandle) {
	// @ts-expect-error use `toggle`, `show` or `hide`
	sidebar.state = { screen: 'wide', view: 'expanded' };
}

export const wrongRules: SidebarRules = {
	...sidebarRules,
	// @ts-expect-error a wider screen brings back the wide view
	open: { ...sidebarRules.open, 'browser:widen': 'closed' }
};
