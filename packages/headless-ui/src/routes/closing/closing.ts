import type { Overlay } from '#lib/layers/close-rules.js';

/** What the page gives the test, for what no user can do by hand. */
export interface Closing {
	open(overlay: Overlay): void;
	close(overlay: Overlay): void;
	openBelow(): void;
	closeBelow(): void;
	openOther(): void;
	unmount(): void;
	/** What `onclose` was told, and what an alert dialog answered. */
	log(): string[];
}

declare global {
	interface Window {
		closing: Closing;
	}
}
