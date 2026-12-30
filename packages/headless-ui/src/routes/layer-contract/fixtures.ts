import type { Component, Snippet } from 'svelte';
import type { LayerKind } from '#lib/layer-model.js';
import Dialog from './fixtures/Dialog.svelte';
import Popover from './fixtures/Popover.svelte';

/**
 * What a component has to offer to be tested by `tests/layer-contract.spec.ts`. Render `children`
 * inside the layer, and only while it is open: they hold the same fixtures again.
 */
export type LayerFixture = Component<
	{ children: Snippet },
	{
		/** Call `settled` each time this opening reports that it is over. Once is right. */
		open(settled: () => void): void;
		close(): void;
	}
>;

/**
 * To test a component, put its fixture here. Nothing else has to change. A new `LayerKind` does not
 * compile until it is listed, and `null` means that there is no component to test yet.
 */
export const fixtures: Readonly<Record<LayerKind, LayerFixture | null>> = {
	dialog: Dialog,
	popover: Popover
};
