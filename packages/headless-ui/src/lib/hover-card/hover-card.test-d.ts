// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { ComponentProps } from 'svelte';
import { createOpenDelayGroup } from '../open-delay/index.js';
import * as HoverCard from './index.js';

export function wrong() {
	// @ts-expect-error the delays have to be written down
	HoverCard.use();
	// @ts-expect-error the close delay is missing
	HoverCard.use({ openDelay: 700 });
	const group = createOpenDelayGroup({ skipDelayFor: 300 });
	// @ts-expect-error cards take no turns, so a tooltip inside cannot close its card
	HoverCard.use({ openDelay: 700, closeDelay: 300, group });
}

type Props = ComponentProps<typeof HoverCard.Content>;
// @ts-expect-error focus goes to what is inside, not to the card
export const tabindex: Pick<Props, 'tabindex'> = {};
// @ts-expect-error the card decides when it shows
export const popover: Pick<Props, 'popover'> = {};
