// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import { useDialog } from './dialog.svelte.js';

export function wrong() {
	const dialog = useDialog<{ name: string }, boolean>();
	// @ts-expect-error data is required
	void dialog.open();
	// @ts-expect-error not the result type
	dialog.settle('yes');
}
