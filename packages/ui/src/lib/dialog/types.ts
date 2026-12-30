import type { DialogAttributes, DialogHandle } from '@jannabiforever/headless-ui/dialog';
import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

export type DialogContentProps<Data, Result> = DialogAttributes & {
	/** What `Dialog.use` returned. */
	of: DialogHandle<Data, Result>;
	/** Adds a close button in the corner. This is what a screen reader calls it. */
	closeLabel?: string | undefined;
	children: Snippet<[data: Data, close: (result: Result) => void]>;
};

export type DialogFooterProps = HTMLAttributes<HTMLDivElement> & { children: Snippet };
