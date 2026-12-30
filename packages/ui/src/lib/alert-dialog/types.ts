import type { AlertDialogHandle } from '@jannabiforever/headless-ui/alert-dialog';
import type { Snippet } from 'svelte';

/** Plain text, or a snippet when it needs markup or the data given to `open`. */
export type AlertDialogText<Data> = string | Snippet<[data: Data]>;

/** `small` is narrower and centred, with buttons of equal width. */
export type AlertDialogSize = 'medium' | 'small';

export type AlertDialogActionVariant = 'primary' | 'destructive';

export interface AlertDialogProps<Data> {
	/** What `useAlertDialog` returned. */
	of: AlertDialogHandle<Data>;
	/** The question. A screen reader reads it when the dialog opens. */
	title: AlertDialogText<Data>;
	/** What happens next. It is read along with the title. */
	description: AlertDialogText<Data>;
	/** The safe button. It has the focus at first. */
	cancel: AlertDialogText<Data>;
	/** The button that goes ahead. */
	action: AlertDialogText<Data>;
	actionVariant?: AlertDialogActionVariant | undefined;
	/** Holds the answer back, such as until a name is typed. */
	actionDisabled?: boolean | undefined;
	/** An icon or image beside the title. */
	media?: Snippet<[data: Data]> | undefined;
	/** Anything more, between the description and the buttons. */
	children?: Snippet<[data: Data]> | undefined;
	size?: AlertDialogSize | undefined;
}
