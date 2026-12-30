import { createGroup, use as useHeadless } from '@jannabiforever/headless-ui/tooltip';

export type { TooltipHandle } from '@jannabiforever/headless-ui/tooltip';
export { default as TooltipContent } from './TooltipContent.svelte';

/** All tooltips of the page take turns. */
const group = createGroup({ skipDelayFor: 300 });

/** Call it while a component initialises. It needs no provider. */
export function useTooltip({
	openDelay = 500,
	closeDelay = 150
}: {
	/** Milliseconds. Keyboard focus, and moving on from another tooltip, do not wait. */
	openDelay?: number | undefined;
	/** Milliseconds. Also the time to move the pointer onto the tooltip. */
	closeDelay?: number | undefined;
} = {}) {
	return useHeadless({ openDelay, closeDelay, group });
}
