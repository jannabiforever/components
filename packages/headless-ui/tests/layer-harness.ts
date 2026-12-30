import type { Page } from '@playwright/test';
import { layersOf, type LayerKind, type Scene, type SceneSignal } from '../src/lib/layer-model.js';

/** Every scene with at most `depth` layers, written out without using the rules. */
export function scenesUpTo(depth: number): Scene[] {
	const kinds: readonly LayerKind[] = ['dialog', 'popover'];
	let stacks: LayerKind[][] = [[]];
	const scenes: Scene[] = [];
	for (let layers = 0; layers <= depth; layers++) {
		for (const stack of stacks) {
			// Focus can be in any layer from the top down to the first dialog, or on the page.
			for (let i = stack.length; i >= 0; i--) {
				const over = stack.slice(i).filter((kind) => kind === 'popover');
				if (over.length < stack.length - i) break;
				const focus = stack[i - 1];
				scenes.push(
					focus
						? { under: stack.slice(0, i - 1), focus, over }
						: { under: [], focus: 'page', over }
				);
			}
		}
		stacks = stacks.flatMap((stack) => kinds.map((kind) => [...stack, kind]));
	}
	return scenes;
}

/** Such as `page > dialog* > popover`, where `*` marks the focus. No `*` means focus was lost. */
export function showScene(scene: Scene): string {
	return show(layersOf(scene), scene.focus === 'page' ? 0 : scene.under.length + 1);
}

const show = (layers: readonly string[], focus: number) =>
	['page', ...layers].map((name, i) => (i === focus ? `${name}*` : name)).join(' > ');

/** `remove` takes the top layer out of the document instead of closing it. */
export type BrowserSignal = SceneSignal | 'remove';

/** Plain `<dialog>` and `popover="auto"`, driven by real keys and clicks. */
export async function openLayers(page: Page) {
	await page.setContent(
		'<style>body { margin: 0 } main { margin: 200px }</style><main></main>'
	);

	/** Closes everything and starts again. */
	const reset = () =>
		page.evaluate(() => {
			const page = document.querySelector('main')!;
			page.replaceChildren();
			const layers: HTMLElement[] = [page];
			const isOpen = (el: HTMLElement) => el === page || el.matches(':modal, :popover-open');

			const addButtons = (layer: HTMLElement) => {
				for (const kind of ['dialog', 'popover'] as const) {
					const button = document.createElement('button');
					button.textContent = kind;
					button.dataset.open = kind;
					button.onclick = () => open(kind, layer);
					layer.append(button);
				}
			};
			const open = (kind: 'dialog' | 'popover', from: HTMLElement) => {
				const layer = document.createElement(kind === 'dialog' ? 'dialog' : 'div');
				layer.dataset.kind = kind;
				addButtons(layer);
				// Inside the layer that opens it. Anywhere else, opening it would close that popover.
				from.append(layer);
				layers.push(layer);
				if (layer instanceof HTMLDialogElement) layer.showModal();
				else {
					layer.popover = 'auto';
					layer.showPopover();
				}
			};
			addButtons(page);
			const opened = () => layers.filter((layer) => layer.isConnected && isOpen(layer));
			const focused = () => {
				const layer = document.activeElement?.closest<HTMLElement>('[data-kind], main');
				const index = layer ? opened().indexOf(layer) : -1;
				// Focus on nothing counts as focus on the page, unless a dialog makes the page inert.
				return index < 0 && !document.querySelector(':modal') ? 0 : index;
			};
			Object.assign(window, { opened, focused });
			page.querySelector('button')!.focus();
		});

	const read = () =>
		page.evaluate(() => {
			const { opened, focused } = window as any;
			return {
				layers: opened()
					.slice(1)
					.map((el: HTMLElement) => el.dataset.kind) as string[],
				focus: focused() as number
			};
		});

	const focusLayer = (index: number) =>
		page.evaluate((index) => (window as any).opened()[index]?.querySelector('button').focus(), index);

	async function send(signal: BrowserSignal) {
		switch (signal) {
			case 'open:dialog':
			case 'open:popover':
				await page.evaluate((kind) => {
					const layer = document.activeElement!.closest('[data-kind], main')!;
					layer.querySelector<HTMLElement>(`:scope > [data-open=${kind}]`)!.focus();
				}, signal.slice(5));
				return page.keyboard.press('Enter');
			case 'close':
			case 'remove':
				return page.evaluate((remove) => {
					const [page, ...layers] = (window as any).opened() as HTMLElement[];
					const top = layers.at(-1);
					if (!page || !top) return;
					if (remove) top.remove();
					else if (top instanceof HTMLDialogElement) top.close();
					else top.hidePopover();
				}, signal === 'remove');
			case 'escape':
				return page.keyboard.press('Escape');
			case 'outside':
				return page.mouse.click(2, 2);
			case 'focus:up':
			case 'focus:down': {
				const { focus } = await read();
				const to = focus + (signal === 'focus:up' ? 1 : -1);
				if (to >= 0) await focusLayer(to);
			}
		}
	}

	return {
		send,
		async read() {
			const { layers, focus } = await read();
			return show(layers, focus);
		},
		/** Opens each layer from the one below it, then moves focus. Returns where the browser got to. */
		async build(scene: Scene) {
			await reset();
			for (const [i, kind] of layersOf(scene).entries()) {
				await send(`open:${kind}`);
				await focusLayer(i + 1);
			}
			await focusLayer(scene.focus === 'page' ? 0 : scene.under.length + 1);
			const { layers, focus } = await read();
			return show(layers, focus);
		}
	};
}

/** Known differences, in the words of RULES.md. `browserLosesFocus` has the same ones as code. */
export const browserGaps = [
	'A top layer that is removed from the document, instead of closed, loses its focus. No layer has it, not even under a dialog.',
	'Closing a focused popover while another popover is open anywhere below it loses its focus too. Browsers only give focus back for the first popover.',
	'Playwright\'s WebKit lets `focus()` leave a dialog for the layer below when there is another dialog further down. Real Safari is not tested.',
	'Layers opened without a click or key press each can close together on one Escape in Chromium.',
	'A layer that is not inside the popover it was opened from closes that popover.',
	'Holding Escape down closes one layer after another. `Dialog` counts it as one press.'
];

export function browserLosesFocus({ under, focus, over }: Scene, signal: BrowserSignal): boolean {
	if (focus === 'page' || over.length > 0) return false;
	if (signal === 'remove') return true;
	const givesBack = focus === 'dialog' || !under.includes('popover');
	return (signal === 'close' || signal === 'escape') && !givesBack;
}
