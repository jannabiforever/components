import { on } from 'svelte/events';
import type { LayerStack } from '../layers/stack.svelte.js';
import type { DialogHandle } from './dialog.svelte.js';

/** A choice between closing and staying open. */
export type CloseOrStay = 'close' | 'stay';

/** False for the backdrop, whose events go to the dialog element too. */
export function isInside(shell: HTMLElement, { clientX, clientY }: MouseEvent) {
	const { left, right, top, bottom } = shell.getBoundingClientRect();
	return clientX >= left && clientX <= right && clientY >= top && clientY <= bottom;
}

/**
 * Decides what a click outside a dialog does. Both ends of the click must be outside, so selecting
 * text past the edge does not close it. Returns what to run to stop listening.
 */
export function watchOutside(
	shell: HTMLElement,
	options: {
		readonly stack: LayerStack;
		readonly of: DialogHandle<any, any>;
		readonly outsideClick: CloseOrStay;
	}
) {
	let downOutside = false;
	const isOutside = (event: MouseEvent) => event.target === shell && !isInside(shell, event);
	const off = [
		on(shell, 'pointerdown', (event) => {
			// An open popover on top takes the click for itself.
			downOutside = isOutside(event) && options.stack.layers.at(-1) === options.of.current;
		}),
		on(shell, 'click', (event) => {
			if (downOutside && isOutside(event) && options.outsideClick === 'close') {
				options.of.dismissFor('user:outside');
			}
			downOutside = false;
		})
	];
	return () => {
		for (const remove of off) remove();
	};
}
