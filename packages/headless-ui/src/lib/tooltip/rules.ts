/** `tests/popup-rules.spec.ts` writes rules/tooltip.md from this. */
import type { PopupEffect } from '../open-delay/popup-rules.js';

/** What can happen to a tooltip, besides what rules/open-delay.md has. */
export type TooltipEvent = 'trigger:pointerdown' | 'trigger:click';

export const tooltipRules = {
	// Using the control answers what it does, and may open something in the same place.
	'trigger:pointerdown': 'close',
	// From the keyboard and screen readers there is no pointerdown.
	'trigger:click': 'close'
} as const satisfies Record<TooltipEvent, PopupEffect>;
