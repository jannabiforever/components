// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { ComponentProps } from 'svelte';
import * as Tooltip from './index.js';

export function wrong() {
	// @ts-expect-error the delays and the group have to be written down
	Tooltip.use();
	// @ts-expect-error whether tooltips take turns is missing
	Tooltip.use({ openDelay: 500, closeDelay: 100 });
}

type Props = ComponentProps<typeof Tooltip.Content>;
// @ts-expect-error it is always a tooltip
export const role: Pick<Props, 'role'> = {};
// @ts-expect-error a tooltip takes no focus
export const tabindex: Pick<Props, 'tabindex'> = {};
