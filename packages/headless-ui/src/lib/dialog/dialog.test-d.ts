// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import { useDialog, type DialogAttributes } from './dialog.svelte.js';

export function wrong() {
	const dialog = useDialog<{ name: string }, boolean>();
	// @ts-expect-error data is required
	void dialog.open();
	// @ts-expect-error not the result type
	dialog.settle('yes');
}

export const attributes: DialogAttributes = {
	role: 'alertdialog',
	class: ['card', { wide: true }],
	'aria-label': 'Delete file',
	// @ts-expect-error only `open()` opens it, so that it is in the stack
	open: true
};

export const events: DialogAttributes = {
	// @ts-expect-error the Escape rules decide this
	oncancel() {}
};
