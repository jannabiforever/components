// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import { useAlertDialog, type AlertAnswer } from './alert-dialog.svelte.js';

export async function answers() {
	const remove = useAlertDialog<{ name: string }>();
	const answer: AlertAnswer = await remove.open({ name: 'a.txt' });
	// @ts-expect-error Escape is an answer of its own, so it cannot be mistaken for a button
	const choice: 'action' | 'cancel' = answer;
	// @ts-expect-error an answer is never a boolean, so `if (answer)` cannot be meant
	const yes: boolean = answer;
	return [choice, yes];
}

export function wrong() {
	const remove = useAlertDialog<{ name: string }>();
	// @ts-expect-error data is required
	void remove.open();
	// @ts-expect-error wrong data
	void remove.open({ name: 1 });
	const about = useAlertDialog();
	// @ts-expect-error takes no data
	void about.open(1);
}
