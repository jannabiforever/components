// Type tests. `pnpm run check` fails if an impossible scene starts to compile.
// `layer-model-cases.test-d.ts` has the results of every signal.
import {
	browserEscapeRules,
	nextScene,
	type After,
	type At,
	type EscapeRules,
	type LayerKind,
	type Scene
} from './layer-model.js';

export const deep: Scene = {
	under: ['dialog', 'popover', 'dialog', 'popover', 'dialog'],
	focus: 'popover',
	over: ['popover']
};

export const wrong: Scene[] = [
	// @ts-expect-error focus cannot be under a dialog
	{ under: ['popover'], focus: 'popover', over: ['dialog'] },
	// @ts-expect-error nor on the page under one
	{ under: [], focus: 'page', over: ['popover', 'dialog'] },
	// @ts-expect-error nothing is under the page
	{ under: ['dialog'], focus: 'page', over: [] },
	// @ts-expect-error focus is always somewhere
	{ under: ['dialog'], over: [] }
];

export const missing: EscapeRules = {
	dialog: { dialog: 'stop', popover: 'stop' },
	// @ts-expect-error every pair needs an answer
	popover: { popover: 'continue' }
};

// How many layers there are is not known here, so only a `Scene` comes out, never a wrong guess.
export const unknown: Scene extends After<Scene, 'escape'> ? true : false = true;

// When a layer or a rule may be one of several, every scene that can follow is in the result.
const expectScenes = <Actual, Expected>(
	..._: [Actual] extends [Expected] ? ([Expected] extends [Actual] ? [] : [Expected]) : [Expected]
): void => {};

type Page<Over extends readonly 'popover'[] = readonly []> = At<readonly [], 'page', Over>;
type Only<Kind extends LayerKind> = At<readonly [], Kind, readonly []>;
type Mixed = {
	dialog: { dialog: 'stop'; popover: 'stop' };
	popover: { dialog: 'stop'; popover: 'continue' };
};

expectScenes<
	After<At<readonly ['popover'], 'popover', readonly []>, 'escape', EscapeRules>,
	Only<'popover'> | Page
>();
expectScenes<After<Only<LayerKind>, 'focus:down'>, Only<'dialog'> | Page<readonly ['popover']>>();
expectScenes<After<Only<LayerKind>, 'outside'>, Only<'dialog'> | Page>();
expectScenes<
	After<At<readonly [LayerKind], 'popover', readonly []>, 'escape', Mixed>,
	Only<'dialog'> | Page
>();
expectScenes<
	After<At<readonly [LayerKind], 'popover', readonly []>, 'outside'>,
	Only<'dialog'> | Page
>();
expectScenes<
	After<At<readonly [] | readonly ['dialog'], 'popover', readonly []>, 'close'>,
	Only<'dialog'> | Page
>();

// @ts-expect-error not a signal
nextScene(browserEscapeRules, deep, 'blur');
