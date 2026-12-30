import type { Attachment } from 'svelte/attachments';
import { on } from 'svelte/events';

/** Spread on the element around the control and its addons. */
export const inputGroup = { 'data-input-group': '' } as const;

/**
 * Spread on the control of the group. The group looks for this mark to know what to focus, and
 * whether the control has focus, is invalid or is disabled. Any focusable element can carry it.
 */
export const inputGroupControl = { 'data-input-group-control': '' } as const;

/**
 * What pressing an addon does, away from any button or link in it.
 *
 * - `focus-control`: moves focus to the control, or keeps it there. The text of the addon cannot be
 *   selected with the mouse.
 * - `none`: leaves it to the browser, which takes focus away from the control and lets the text be
 *   selected.
 */
export type AddonPress = 'focus-control' | 'none';

/** These handle their own press, and so does everything in a popover or dialog inside the addon. */
const ownPress =
	'a[href], button, input, select, textarea, label, summary, dialog, [popover], [tabindex], [contenteditable]';

/** Attach to an addon. */
export function addonPress(press: () => AddonPress): Attachment<HTMLElement> {
	return (addon) =>
		// `mousedown` and not `click`: by then the control would have lost focus and got it back, and
		// anything that listens for blur, such as validation, would have run.
		on(addon, 'mousedown', (event) => {
			if (press() === 'none' || event.button !== 0 || event.defaultPrevented) return;
			const own = event.target instanceof Element && event.target.closest(ownPress);
			if (own && addon.contains(own)) return;
			const control = addon
				.closest('[data-input-group]')
				?.querySelector<HTMLElement>('[data-input-group-control]');
			if (!control || control.matches(':disabled, [aria-disabled="true"]')) return;
			event.preventDefault();
			control.focus();
		});
}
