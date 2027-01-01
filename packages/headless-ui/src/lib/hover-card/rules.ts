/** `tests/popup-rules.spec.ts` writes rules/hover-card.md from this. */
import type { PopupEffect } from '../open-delay/popup-rules.js';

/** What can happen to a hover card, besides what rules/open-delay.md has. */
export type HoverCardEvent =
	| 'trigger:pointerdown'
	| 'trigger:click'
	| 'selection:made'
	| 'selection:cleared-in-use'
	| 'selection:cleared-unused'
	| 'focus:returned';

export const hoverCardRules = {
	'trigger:pointerdown': 'nothing',
	'trigger:click': 'close',
	// The pointer may have left before the browser reported the selection.
	'selection:made': 'open',
	'selection:cleared-in-use': 'nothing',
	'selection:cleared-unused': 'close',
	// Focus that arrives on the trigger would open it again.
	'focus:returned': 'close'
} as const satisfies Record<HoverCardEvent, PopupEffect>;

/** How long it stays after the pointer and focus left: `closeDelay`, or `never` by itself. */
export const closeDelayRules = {
	'no-selection': 'closeDelay',
	'text-selected': 'never'
} as const satisfies Record<string, 'closeDelay' | 'never'>;
export type CardSelection = keyof typeof closeDelayRules;
