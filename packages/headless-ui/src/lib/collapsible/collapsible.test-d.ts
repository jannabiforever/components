// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import { useCollapsible } from './collapsible.svelte.js';
import { collapsibleRules, type CollapsibleRules } from './rules.js';

export function wrong() {
	// @ts-expect-error the server and the browser must agree on an id
	useCollapsible();

	const files = useCollapsible('files', {
		onopenchange(open, cause) {
			open satisfies boolean;
			cause satisfies 'user:press' | 'browser:reveal';
			// @ts-expect-error the browser can open it too
			cause satisfies 'user:press';
		}
	});
	files.open = true;
	// @ts-expect-error it is open or closed, nothing else
	files.open = undefined;
	// @ts-expect-error it comes from the options
	files.disabled = true;
}

export const wrongRules: CollapsibleRules = {
	// @ts-expect-error a press on a closed one must open it
	closed: { ...collapsibleRules.closed, 'user:press': null },
	// @ts-expect-error the browser never closes it
	open: { ...collapsibleRules.open, 'browser:reveal': 'closed' }
};
