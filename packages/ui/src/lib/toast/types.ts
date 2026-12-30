import type { Provider } from '@jannabiforever/headless-ui/toast';
import type { ComponentProps } from 'svelte';

/** `start` and `end` follow the reading direction. */
export type ToastPosition =
	| 'top-start'
	| 'top'
	| 'top-end'
	| 'bottom-start'
	| 'bottom'
	| 'bottom-end';

export type ToastProviderProps = Omit<ComponentProps<typeof Provider>, 'toast'> & {
	/** Added to every toast as a close button. This is what a screen reader calls it. */
	closeLabel: string;
	position?: ToastPosition | undefined;
};
