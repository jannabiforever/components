/**
 * What every component that stacks has to do. It runs on whatever `fixtures.ts` in
 * `src/routes/layer-contract` lists, alone and mixed.
 *
 * There are two kinds of check. Scenes are compared with `nextScene`, so they are only as right as
 * the model. `checkPromises` does not know the model, so it also catches what the model gets wrong.
 */
import { expect, test, type Page } from '@playwright/test';
import * as fc from 'fast-check';
import {
	browserEscapeRules,
	closed,
	layersOf,
	nextScene,
	type EscapeRules,
	type LayerKind,
	type Scene,
	type SceneSignal
} from '../src/lib/layer-model.js';
import type { Contract, Snapshot } from '../src/routes/layer-contract/contract.js';
import { scenesUpTo, showScene } from './layer-harness.js';

declare global {
	interface Window {
		contract: Contract;
	}
}

declare const process: { env: Record<string, string | undefined> };
/** Raise it for a longer search, such as `CONTRACT_RUNS=1000 pnpm test layer-contract`. */
const RUNS = Number(process.env.CONTRACT_RUNS ?? 40);
const DEPTH = 3;

/** Things the model has a rule for, some of them done in a second way. */
type ModelStep = SceneSignal | 'remove' | 'escape:held';
const sameAs = (step: ModelStep): SceneSignal =>
	step === 'remove' ? 'close' : step === 'escape:held' ? 'escape' : step;

/** Things the model has no rule for. `at` picks one of the open layers. */
type OtherStep =
	| { readonly do: 'close' | 'remove' | 'reopen'; readonly at: number }
	| { readonly do: 'close all' }
	/** Both before the page had a chance to show it. */
	| { readonly do: 'open and close' | 'open and remove'; readonly kind: LayerKind };
type Step = ModelStep | OtherStep;

// A record, so a new signal does not compile until it is added here.
const modelSteps = Object.keys({
	'open:dialog': 0,
	'open:popover': 0,
	close: 0,
	remove: 0,
	escape: 0,
	'escape:held': 0,
	outside: 0,
	'focus:up': 0,
	'focus:down': 0
} satisfies Record<ModelStep, 0>) as ModelStep[];

const showing = ({ opened }: Snapshot) => opened.filter((layer) => layer.showing);
const levelOf = (button: string) => button.slice(0, button.indexOf(':'));
/** The button that opens a level: `page/dialog` is opened by `page:dialog`. */
const openerOf = (level: string) => level.replace(/\/([^/]*)$/, ':$1');

/** In the words of `showScene`. No `*` means that focus was lost. */
function show(snapshot: Snapshot): string {
	const layers = showing(snapshot);
	const levels = ['page', ...layers.map((layer) => layer.level)];
	// Focus on nothing counts as focus on the page, unless a dialog makes the page inert.
	const focus = snapshot.focus
		? levels.indexOf(levelOf(snapshot.focus))
		: layers.some((layer) => layer.kind === 'dialog')
			? -1
			: 0;
	return ['page', ...layers.map((layer) => layer.kind)]
		.map((name, i) => (i === focus ? `${name}*` : name))
		.join(' > ');
}

async function start(page: Page) {
	const errors: string[] = [];
	page.on('pageerror', (error) => errors.push(String(error)));
	await page.goto('/layer-contract');
	await page.waitForFunction(() => window.contract);

	const snapshot = () => page.evaluate(() => window.contract.snapshot());

	async function send(step: Step, before: Snapshot) {
		const levels = showing(before).map((layer) => layer.level);
		const top = levels.at(-1);
		const focused = before.focus ? levelOf(before.focus) : 'page';

		if (typeof step === 'object') {
			switch (step.do) {
				case 'close all':
					return page.evaluate((levels) => {
						for (const level of levels) window.contract.close(level);
					}, levels);
				case 'open and close':
				case 'open and remove':
					return page.evaluate(
						async ([from, kind, how]) => {
							const { contract } = window;
							contract.focus(from, kind);
							contract.open(from, kind);
							if (how === 'open and close') contract.close(`${from}/${kind}`);
							else await contract.remove(`${from}/${kind}`);
						},
						[focused, step.kind, step.do] as const
					);
			}
			const level = levels[step.at % levels.length];
			if (!level) return;
			return page.evaluate(
				async ([level, how]) => {
					const { contract } = window;
					if (how !== 'reopen') return contract[how](level);
					const at = level.lastIndexOf('/');
					contract.open(level.slice(0, at), level.slice(at + 1) as LayerKind);
				},
				[level, step.do] as const
			);
		}

		switch (step) {
			case 'open:dialog':
			case 'open:popover':
				await page.evaluate(([from, kind]) => window.contract.focus(from, kind), [
					focused,
					step.slice(5) as LayerKind
				] as const);
				return page.keyboard.press('Enter');
			case 'close':
			case 'remove':
				if (!top) return;
				return page.evaluate(([level, how]) => window.contract[how](level), [top, step] as const);
			case 'escape':
				return page.keyboard.press('Escape');
			case 'escape:held':
				for (let i = 0; i < 4; i++) await page.keyboard.down('Escape');
				return page.keyboard.up('Escape');
			case 'outside':
				return page.mouse.click(2, 2);
			case 'focus:up':
			case 'focus:down': {
				// Playwright's WebKit lets `focus()` leave a dialog. That is in `browserGaps`, and no
				// component can prevent it, so do not try.
				const isWebkit = page.context().browser()?.browserType().name() === 'webkit';
				if (isWebkit && step === 'focus:down' && focused.endsWith('/dialog')) return;
				const all = ['page', ...levels];
				const to = all[all.indexOf(focused) + (step === 'focus:up' ? 1 : -1)];
				if (to) await page.evaluate((to) => window.contract.focus(to), to);
			}
		}
	}

	return {
		kinds: await page.evaluate(() => window.contract.kinds),
		async reset(escape: EscapeRules) {
			await page.evaluate((escape) => window.contract.reset(escape), escape);
			return snapshot();
		},
		/** Does one thing, checks everything that does not depend on the model, and looks again. */
		async take(step: Step, before: Snapshot) {
			await send(step, before);
			const after = await snapshot();
			expect(errors, 'nothing throws').toEqual([]);
			checkPromises(step, before, after);
			return after;
		}
	};
}

/** What must hold after any step, whatever the model and the Escape table say. */
function checkPromises(step: Step, before: Snapshot, after: Snapshot) {
	const when = `after ${JSON.stringify(step)}`;
	const layers = showing(after);
	const isShowing = (level: string) =>
		level === 'page' || layers.some((layer) => layer.level === level);

	for (const { level, showing, settled } of after.opened) {
		expect(settled, `${level} settles once, when it closes, ${when}`).toBe(showing ? 0 : 1);
	}
	for (const kind of ['dialog', 'popover'] as const) {
		const open = layers.filter((layer) => layer.kind === kind).length;
		expect(after.native[kind], `no ${kind} element is left behind ${when}`).toBe(open);
	}
	for (const { level } of layers) {
		const below = level.slice(0, level.lastIndexOf('/'));
		expect(isShowing(below), `${level} does not outlive the layer it is in, ${when}`).toBe(true);
	}
	const topDialog = layers.map((layer) => layer.kind).lastIndexOf('dialog');
	if (topDialog >= 0) {
		const usable = layers.slice(topDialog).map((layer) => layer.level);
		expect(usable, `focus is not under or outside the top dialog ${when}`).toContain(
			after.focus && levelOf(after.focus)
		);
	}

	// A click may move focus by itself, and so do opening a layer and moving focus.
	const reopens = typeof step === 'object' && step.do === 'reopen';
	const movesFocus =
		typeof step === 'string' && (step === 'outside' || /^(open|focus):/.test(step));
	if (reopens || movesFocus || !before.focus) return;
	const opensNothing = typeof step === 'string' || !step.do.startsWith('open and');
	let expected = before.focus;
	if (!opensNothing) expected = `${levelOf(expected)}:${(step as { kind: LayerKind }).kind}`;
	// Down through the layers that closed, to what opened the lowest of them.
	while (!isShowing(levelOf(expected))) expected = openerOf(levelOf(expected));
	expect(after.focus, `focus stays, or goes back to what opened the layer, ${when}`).toBe(expected);
}

const escapeStep = fc.constantFrom('stop', 'continue');
const escapeRules: fc.Arbitrary<EscapeRules> = fc.record({
	dialog: fc.record({ dialog: escapeStep, popover: escapeStep }),
	popover: fc.record({ dialog: escapeStep, popover: escapeStep })
});
const everyEscapeRules = (kinds: readonly LayerKind[]): EscapeRules[] =>
	kinds
		.flatMap((below) => kinds.map((above) => [below, above] as const))
		.reduce<EscapeRules[]>(
			(all, [below, above]) =>
				all.flatMap((rules) => [
					rules,
					{ ...rules, [below]: { ...rules[below], [above]: 'continue' } }
				]),
			[browserEscapeRules]
		);

/** A table that only differs in pairs that are not in the scene is tested once, to save time. */
function matters(rules: EscapeRules, scene: Scene): boolean {
	const layers = layersOf(scene);
	const pairs = layers.slice(1).map((above, i) => `${layers[i]}-${above}`);
	return continuing(rules).every((pair) => pairs.includes(pair));
}

/** Such as `, continuing for dialog-popover`, read as below-above. */
function continues(rules: EscapeRules): string {
	const pairs = continuing(rules);
	return pairs.length > 0 ? `, continuing for ${pairs.join(' and ')}` : '';
}

const continuing = (rules: EscapeRules): string[] =>
	Object.entries(rules).flatMap(([below, steps]) =>
		Object.entries(steps).flatMap(([above, step]) => (step === 'continue' ? `${below}-${above}` : []))
	);

/** Only the steps that the listed components can take. Opening is common, so that layers pile up. */
function stepsFor(available: readonly LayerKind[]) {
	const steps = modelSteps.filter(
		(step) => !step.startsWith('open:') || available.some((kind) => step === `open:${kind}`)
	);
	const model: fc.Arbitrary<ModelStep> = fc.oneof(
		fc.constantFrom(...steps),
		fc.constantFrom(...available.map((kind) => `open:${kind}` as const))
	);
	const other: fc.Arbitrary<OtherStep> = fc.oneof(
		fc.record({ do: fc.constantFrom('close', 'remove', 'reopen'), at: fc.nat(5) }),
		fc.constant({ do: 'close all' } as const),
		fc.record({
			do: fc.constantFrom('open and close', 'open and remove'),
			kind: fc.constantFrom(...available)
		})
	);
	return { steps, model, any: fc.oneof({ weight: 2, arbitrary: model }, other) };
}

for (const step of modelSteps) {
	test(`${step} does what the model says in every scene`, async ({ page }) => {
		test.slow();
		const layers = await start(page);
		const { steps } = stepsFor(layers.kinds);
		test.skip(!steps.includes(step), 'no component for it yet');

		const scenes = scenesUpTo(DEPTH).filter((scene) =>
			[...scene.under, scene.focus, ...scene.over].every(
				(kind) => kind === 'page' || layers.kinds.includes(kind)
			)
		);
		const tables = sameAs(step) === 'escape' ? everyEscapeRules(layers.kinds) : [browserEscapeRules];
		const expected: string[] = [];
		const actual: string[] = [];
		for (const rules of tables) {
			for (const scene of scenes) {
				if (!matters(rules, scene)) continue;
				let now = await layers.reset(rules);
				// Opens each layer from the one below it, then moves focus down to where it belongs.
				for (const kind of [...scene.under, scene.focus, ...scene.over]) {
					if (kind === 'page') continue;
					now = await layers.take(`open:${kind}`, now);
					if (kind === 'popover' && !show(now).endsWith('*')) now = await layers.take('focus:up', now);
				}
				for (const _ of scene.over) now = await layers.take('focus:down', now);
				expect(show(now)).toBe(showScene(scene));

				const label = `${showScene(scene)}${continues(rules)} => `;
				expected.push(label + showScene(nextScene(rules, scene, sameAs(step))));
				actual.push(label + show(await layers.take(step, now)));
			}
		}
		expect(actual).toEqual(expected);
	});
}

// When one of these fails, fast-check looks for the shortest steps that still fail and prints them.
test('any steps in a row do what the model says', async ({ page }) => {
	test.setTimeout(30_000 + RUNS * 5_000);
	const layers = await start(page);
	const steps = fc.array(stepsFor(layers.kinds).model, { maxLength: 15, size: 'max' });
	await fc.assert(
		fc.asyncProperty(escapeRules, steps, async (rules, steps) => {
			let scene: ReturnType<typeof nextScene> = closed;
			let now = await layers.reset(rules);
			for (const step of steps) {
				const from = showScene(scene);
				scene = nextScene(rules, scene, sameAs(step));
				now = await layers.take(step, now);
				expect(show(now), `${from} after ${step}`).toBe(showScene(scene));
			}
		}),
		{ numRuns: RUNS }
	);
});

test('nothing breaks when the app does what the model has no rule for', async ({ page }) => {
	test.setTimeout(30_000 + RUNS * 5_000);
	const layers = await start(page);
	const steps = fc.array(stepsFor(layers.kinds).any, { maxLength: 15, size: 'max' });
	await fc.assert(
		fc.asyncProperty(escapeRules, steps, async (rules, steps) => {
			let now = await layers.reset(rules);
			for (const step of steps) now = await layers.take(step, now);
			await layers.take({ do: 'close all' }, now);
		}),
		{ numRuns: RUNS }
	);
});
