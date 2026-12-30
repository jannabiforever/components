import { createContext } from 'svelte';
import { useDialog, type DialogHandle } from '../dialog/dialog.svelte.js';

/** What the two buttons answer. */
export type AlertChoice = 'action' | 'cancel';

/**
 * How an alert dialog ended. `dismissed` means that neither button was pressed: Escape, the Android
 * back gesture, or the component that owns it going away. Only `action` is a yes.
 */
export type AlertAnswer = AlertChoice | 'dismissed';

/** One registered alert dialog. It lives as long as the component that created it. */
export class AlertDialogHandle<Data> {
	/** The dialog underneath, for `AlertDialog.Content`. */
	readonly dialog = useDialog<Data, AlertChoice>();

	/** Shows it above any open layers. Always resolves, and never with `undefined`. */
	async open(...args: Parameters<DialogHandle<Data, AlertChoice>['open']>): Promise<AlertAnswer> {
		return (await this.dialog.open(...args)) ?? 'dismissed';
	}
}

/** Call it while a component initialises, below a `Dialog.Provider`. */
export function useAlertDialog<Data = void>() {
	return new AlertDialogHandle<Data>();
}

/** What the parts inside an `AlertDialog.Content` share. */
export const [getAlertDialog, setAlertDialog] = createContext<{
	readonly answer: (choice: AlertChoice) => void;
	readonly titleId: string;
	readonly descriptionId: string;
}>();
