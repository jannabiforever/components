import { expect, test } from '@playwright/test';
import {
	browserEscapeRules,
	closed,
	layersOf,
	nextScene,
	type Scene,
	type SceneSignal
} from '../src/lib/layer-model.js';
import {
	browserLosesFocus,
	openLayers,
	scenesUpTo,
	showScene,
	type BrowserSignal
} from './layer-harness.js';

// A record, so a new signal does not compile until it is added here.
const signals = Object.keys({
	'open:dialog': 0,
	'open:popover': 0,
	close: 0,
	escape: 0,
	outside: 0,
	'focus:up': 0,
	'focus:down': 0
} satisfies Record<SceneSignal, 0>) as SceneSignal[];

const DEPTH = 4;

test('the signals reach every possible scene and no other', () => {
	const reached = new Set([showScene(closed)]);
	const queue: Scene[] = [closed];
	for (const scene of queue) {
		for (const signal of signals) {
			const next = nextScene(browserEscapeRules, scene, signal);
			if (layersOf(next).length > DEPTH || reached.has(showScene(next))) continue;
			reached.add(showScene(next));
			queue.push(next);
		}
	}
	expect([...reached].sort()).toEqual(scenesUpTo(DEPTH).map(showScene).sort());
});

for (const signal of [...signals, 'remove'] satisfies BrowserSignal[]) {
	test(`the browser agrees on ${signal}`, async ({ page, browserName }) => {
		const layers = await openLayers(page);
		const expected: string[] = [];
		const actual: string[] = [];
		for (const scene of scenesUpTo(DEPTH)) {
			expect(await layers.build(scene)).toBe(showScene(scene));
			await layers.send(signal);

			const next = nextScene(browserEscapeRules, scene, signal === 'remove' ? 'close' : signal);
			let shown = showScene(next);
			if (browserLosesFocus(scene, signal)) {
				shown = shown.replace('*', '');
				// With no dialog open, focus on nothing is the same scene as focus on the page.
				if (!layersOf(next).includes('dialog')) shown = shown.replace('page', 'page*');
			}
			if (browserName === 'webkit' && signal === 'focus:down' && webkitEscapesDialog(scene)) {
				shown = showScene(scene).replace('*', '').split(' > ')
					.map((name, i) => (i === scene.under.length ? `${name}*` : name))
					.join(' > ');
			}
			expected.push(`${showScene(scene)} => ${shown}`);
			actual.push(`${showScene(scene)} => ${await layers.read()}`);
		}
		expect(actual).toEqual(expected);
	});
}

/** Only when another dialog is open below. Under the first dialog, everything is inert as it should be. */
function webkitEscapesDialog({ under, focus }: Scene) {
	return focus === 'dialog' && under.includes('dialog');
}
