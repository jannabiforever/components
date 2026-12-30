// Type tests. `pnpm check` fails if a wrong use below stops being an error.
import * as Headless from '@jannabiforever/headless-ui/resizable';
import type { Snippet } from 'svelte';
import ResizableGroup from './ResizableGroup.svelte';
import ResizableHandle from './ResizableHandle.svelte';
import ResizablePanel from './ResizablePanel.svelte';

declare const children: Snippet;
declare const internals: Parameters<typeof ResizableGroup>[0];
declare const saved: Headless.PanelLayout | undefined;

export function wrong() {
	ResizableGroup(internals, { orientation: 'vertical', step: '10px', children });
	ResizablePanel(internals, { defaultSize: '25.5%', ...saved });
	ResizablePanel(internals, { defaultSize: '240px', belowMin: { collapseTo: '0px' } });
	ResizableHandle(internals, { label: 'Files', grip: true });

	// @ts-expect-error a size needs a unit
	ResizablePanel(internals, { defaultSize: '25' });
	// @ts-expect-error a size needs a unit
	ResizablePanel(internals, { defaultSize: 25 });
	// @ts-expect-error not a unit
	ResizablePanel(internals, { defaultSize: '10rem' });
	// @ts-expect-error where the panel starts must be stated
	ResizablePanel(internals, {});
	// @ts-expect-error collapsing needs the size to collapse to
	ResizablePanel(internals, { defaultSize: '25%', belowMin: 'collapse' });
	// @ts-expect-error a handle needs a name
	ResizableHandle(internals, {});
	// @ts-expect-error not an orientation
	ResizableGroup(internals, { orientation: 'diagonal', children });

	// @ts-expect-error headless-ui makes no choice for you: the step is missing
	Headless.Group(internals, { orientation: 'horizontal', children });
	// @ts-expect-error headless-ui makes no choice for you: what happens below the minimum is missing
	Headless.Panel(internals, { defaultSize: '25%', minSize: '10%' });
}
