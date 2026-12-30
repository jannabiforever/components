import { use as useHeadless } from '@jannabiforever/headless-ui/hover-card';

export type { HoverCardHandle } from '@jannabiforever/headless-ui/hover-card';
export { default as HoverCardContent } from './HoverCardContent.svelte';

/** Call it while a component initialises. It needs no provider. */
export function useHoverCard({
	openDelay = 700,
	closeDelay = 300
}: {
	/** Milliseconds. Keyboard focus does not wait. */
	openDelay?: number | undefined;
	/** Milliseconds. Also the time to move the pointer onto the card. */
	closeDelay?: number | undefined;
} = {}) {
	return useHeadless({ openDelay, closeDelay });
}
