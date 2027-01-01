import type { Attachment } from 'svelte/attachments';
import type { HTMLAttributes } from 'svelte/elements';
import { on } from 'svelte/events';
import type { AnchoredOptions } from '../anchored/anchored.js';
import { createOpenDelay, type OpenDelay, type OpenDelayOptions } from '../open-delay/index.js';
import { runPopupRule } from '../open-delay/popup-rules.js';
import { tooltipRules, type TooltipEvent } from './rules.js';

/** What `Tooltip.Content` puts on its element, and where that goes. */
export type TooltipAttributes = Omit<
	HTMLAttributes<HTMLDivElement>,
	'children' | 'popover' | 'role' | 'tabindex'
> &
	Omit<AnchoredOptions, 'anchor'>;

/** One tooltip. It closes when the component that created it is destroyed. */
export class TooltipHandle {
	readonly #delay: OpenDelay;
	/** Not state: `mount` both reads and writes it. */
	#mounted = false;
	#contentId = $state.raw<string>();

	constructor(options: OpenDelayOptions) {
		this.#delay = createOpenDelay(options);
	}

	get isOpen() {
		return this.#delay.isOpen;
	}

	/** What it is shown next to: the trigger that was used last. */
	get anchorElement() {
		return this.#delay.triggerElement;
	}

	/** Used by `Tooltip.Content` on its element. */
	mount: Attachment<HTMLElement> = (panel) => {
		if (this.#mounted) throw new Error('This tooltip already has a Tooltip.Content');
		this.#mounted = true;
		this.#contentId = panel.id;
		const off = this.#delay.popup(panel);
		return () => {
			off?.();
			this.#mounted = false;
			this.#contentId = undefined;
		};
	};

	/**
	 * Shows the tooltip for an element, and describes the element with its text:
	 * `<button {@attach tooltip.trigger}>`. To turn it off, attach nothing:
	 * `{@attach collapsed && tooltip.trigger}`.
	 *
	 * On a natively disabled button it works with a mouse only, as such a button takes no focus. If
	 * everyone has to be able to read it, use `aria-disabled` instead.
	 */
	trigger: Attachment<HTMLElement> = (node) => {
		const off = this.#delay.trigger(node);
		const send = (event: TooltipEvent) => runPopupRule(tooltipRules, this.#delay, event);
		const offs = [
			on(node, 'pointerdown', () => send('trigger:pointerdown')),
			on(node, 'click', () => send('trigger:click'))
		];
		// Always, not only while it is open, so that it also reaches those who cannot hover.
		// shortcut: lost if the app changes `aria-describedby` later, watch it if that comes up.
		$effect(() => {
			const id = this.#contentId;
			if (id === undefined) return;
			describe(node, (ids) => [...ids, id]);
			return () => describe(node, (ids) => ids.filter((other) => other !== id));
		});
		return () => {
			off?.();
			for (const off of offs) off();
		};
	};
}

/** Keeps the ids of others, such as the error of a field. */
function describe(node: Element, change: (ids: string[]) => string[]) {
	const ids = change(node.getAttribute('aria-describedby')?.split(/\s+/).filter(Boolean) ?? []);
	if (ids.length > 0) node.setAttribute('aria-describedby', ids.join(' '));
	else node.removeAttribute('aria-describedby');
}

/** Call it while a component initialises. It needs no provider. */
export function useTooltip(options: OpenDelayOptions) {
	return new TooltipHandle(options);
}
