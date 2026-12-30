// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import { usePopover } from './popover.svelte.js';

export function wrong() {
	// @ts-expect-error both choices have to be written down
	usePopover();
	// @ts-expect-error what an outside click does is missing
	usePopover({ focusOnOpen: 'stay' });
	// @ts-expect-error where focus goes is missing
	usePopover({ outsideClick: 'close' });
	// @ts-expect-error not a choice
	usePopover({ outsideClick: 'auto', focusOnOpen: 'stay' });
}
