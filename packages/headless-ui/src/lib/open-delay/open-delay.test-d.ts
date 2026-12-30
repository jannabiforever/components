// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import { createOpenDelay, createOpenDelayGroup } from './index.js';
import type { OpenDelayMachine } from './rules.js';

export function wrong() {
	// @ts-expect-error both delays and the group have to be written down
	createOpenDelay({});
	// @ts-expect-error the close delay is missing
	createOpenDelay({ openDelay: 500, group: null });
	// @ts-expect-error the group is missing, and leaving it out is not the same as `null`
	createOpenDelay({ openDelay: 500, closeDelay: 100 });
	// @ts-expect-error how long the delay is skipped is missing
	createOpenDelayGroup({});
	// @ts-expect-error only events decide whether it is open, or `open` and `close`
	createOpenDelay({ openDelay: 500, closeDelay: 100, group: null }).isOpen = true;
}

export const closed: OpenDelayMachine['closed'] = {
	// @ts-expect-error the pointer has to wait before it opens
	point: () => ({ state: { name: 'open' }, actions: [{ type: 'open' }] }),
	// @ts-expect-error opening has to be reported
	pointwarm: () => ({ state: { name: 'open' }, actions: [] }),
	now: () => ({ state: { name: 'open' }, actions: [{ type: 'open' }] }),
	release: null,
	timeup: null,
	// @ts-expect-error there is nothing to close
	dismiss: () => ({ state: { name: 'closed' }, actions: [{ type: 'close' }] })
};
