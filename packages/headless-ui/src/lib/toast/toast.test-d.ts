// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { Durations, ToastHotkey } from './rules.js';
import { useToaster, type ToastOptions } from './toast.svelte.js';

const action = { label: 'Undo', onclick() {} };

export const kept: ToastOptions = { title: 'Deleted', action, duration: 'forever' };
export const reachable: ToastOptions[] = [
	// @ts-expect-error with an action, how long it stays has to be chosen
	{ title: 'Deleted', action },
	// @ts-expect-error a title is what a screen reader says
	{ description: 'Deleted' },
	// @ts-expect-error loading ends with a promise, so only `promise` shows it
	{ title: 'Saving', kind: 'loading' }
];

// @ts-expect-error every kind needs a choice
export const durations: Durations = { default: 5000, success: 5000, info: 5000, warning: 5000 };

// @ts-expect-error browsers reload the page with it
export const hotkey: ToastHotkey = 'F5';

export function promises(saved: Promise<{ name: string }>) {
	const toast = useToaster();
	toast.promise(saved, {
		loading: { title: 'Saving' },
		success: (file) => ({ title: `Saved ${file.name}` }),
		error: (reason) => ({ title: reason instanceof Error ? reason.message : 'Not saved' })
	});
	toast.promise(saved, {
		loading: { title: 'Saving' },
		// @ts-expect-error not on the value
		success: (file) => ({ title: file.size }),
		// @ts-expect-error a rejection can be anything
		error: (reason) => ({ title: reason.message })
	});
	toast.promise(saved, {
		loading: { title: 'Saving' },
		success: () => ({ title: 'Saved' }),
		// @ts-expect-error a retry button needs a duration too
		error: () => ({ title: 'Not saved', action })
	});
}
