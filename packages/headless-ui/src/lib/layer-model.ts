/**
 * Every state that dialogs and popovers can be stacked in, and where focus is in it. `LayerStack`
 * asks it which layers Escape closes. `tests/layer-model.spec.ts` compares it with real browsers.
 *
 * There are endless states but only seven signals, and every state is reached from `closed` by
 * sending those. How deep the layers go is only known while the app runs, so a `Scene` is described
 * around the focused layer. That is enough to rule out the impossible ones at any depth.
 */
export type LayerKind = 'dialog' | 'popover';

/**
 * Layers from bottom to top are `under`, then `focus`, then `over`. A dialog makes everything below
 * it inert, so only popovers can be over the focus, and focus under a dialog cannot be written.
 */
export type Scene =
	| {
			readonly under: readonly [];
			/** Focus is in no layer: on something in the page, or on nothing. */
			readonly focus: 'page';
			readonly over: readonly 'popover'[];
	  }
	| {
			readonly under: readonly LayerKind[];
			readonly focus: LayerKind;
			readonly over: readonly 'popover'[];
	  };

export const closed = { under: [], focus: 'page', over: [] } as const satisfies Scene;

/**
 * All that can happen. `open:*` comes from the focused layer, `close` is the app closing or removing
 * the top layer, and `focus:*` moves focus by one layer. `outside` is a click outside every layer.
 */
export type SceneSignal =
	| 'open:dialog'
	| 'open:popover'
	| 'close'
	| 'escape'
	| 'outside'
	| 'focus:up'
	| 'focus:down';

/** After Escape closes a layer: the one below stays (`stop`), or closes too (`continue`). */
export type EscapeStep = 'stop' | 'continue';

/** Read as `rules[below][above]`. */
export type EscapeRules = {
	readonly [Below in LayerKind]: { readonly [Above in LayerKind]: EscapeStep };
};

/** What browsers do when each layer was opened by its own click or key press. */
export const browserEscapeRules = {
	dialog: { dialog: 'stop', popover: 'stop' },
	popover: { dialog: 'stop', popover: 'stop' }
} as const satisfies EscapeRules;

/** A scene with these exact layers. */
export type At<
	Under extends readonly LayerKind[],
	Focus extends Scene['focus'],
	Over extends readonly 'popover'[]
> = { readonly under: Under; readonly focus: Focus; readonly over: Over };

/** The focused layer and everything under it. The page itself is not a layer. */
type UpToFocus<S extends Scene> = S['focus'] extends LayerKind
	? readonly [...S['under'], S['focus']]
	: readonly [];

/** Focus on the last of these layers, or on the page when there are none. */
type FocusLast<
	Layers extends readonly LayerKind[],
	Over extends readonly 'popover'[]
> = Layers extends readonly [
	...infer Under extends readonly LayerKind[],
	infer Focus extends LayerKind
]
	? At<Readonly<Under>, Focus, Over>
	: At<readonly [], 'page', Over>;

type Close<S extends Scene> = S['over'] extends readonly [
	...infer Over extends readonly 'popover'[],
	'popover'
]
	? At<S['under'], S['focus'], Readonly<Over>>
	: FocusLast<S['under'], readonly []>;

/**
 * One scene for each kind the focused layer may be. A conditional type looks at a union inside a
 * property as a whole, so without this a layer that may be a popover would count as not one.
 */
type Split<S> = S extends {
	under: infer Under;
	focus: infer Focus extends Scene['focus'];
	over: infer Over;
}
	? Under extends readonly LayerKind[]
		? Focus extends unknown
			? Over extends readonly 'popover'[]
				? At<Under, Focus, Over>
				: never
			: never
		: never
	: never;

type Top<S extends Scene> = S['over'] extends readonly [] ? S['focus'] : 'popover';

type Escape<S extends Scene, Rules extends EscapeRules> =
	Top<S> extends infer Above extends LayerKind
		? Split<Close<S>> extends infer Next
			? Next extends Scene
				? Top<Next> extends infer Below extends LayerKind
					? Continue<Rules[Below][Above], Next, Rules>
					: Next
				: never
			: never
		: S;

/** Both results when the rule may be either. */
type Continue<Step extends EscapeStep, Next extends Scene, Rules extends EscapeRules> =
	Step extends 'continue' ? Escape<Next, Rules> : Next;

type Outside<S> = S extends { focus: 'popover'; under: infer Under extends readonly LayerKind[] }
	? Outside<Split<FocusLast<Under, readonly []>>>
	: S extends Scene
		? At<S['under'], S['focus'], readonly []>
		: never;

/** Every rule. Anything a rule does not mention stays as it is. */
type Rules<S extends Scene, Escapes extends EscapeRules> = {
	'open:dialog': At<UpToFocus<S>, 'dialog', readonly []>;
	'open:popover': At<S['under'], S['focus'], readonly ['popover']>;
	close: Close<S>;
	escape: Escape<S, Escapes>;
	outside: Outside<S>;
	'focus:up': S['over'] extends readonly ['popover', ...infer Over extends readonly 'popover'[]]
		? At<UpToFocus<S>, 'popover', Readonly<Over>>
		: S;
	'focus:down': S['focus'] extends 'popover'
		? FocusLast<S['under'], readonly ['popover', ...S['over']]>
		: S;
};

/**
 * The scene after a signal, worked out by the compiler. When a layer or an Escape rule may be one of
 * several, the result has every scene that can follow. A rule used twice is not remembered, so it
 * can also have one that needs both answers from the same rule. If `S` does not say exactly how many layers
 * there are, all that is known is that the result is a `Scene`.
 */
export type After<
	S extends Scene,
	Signal extends SceneSignal,
	Escapes extends EscapeRules = typeof browserEscapeRules
> = S extends Scene
	? Split<S> extends infer One
		? One extends Scene
			? number extends One['under']['length'] | One['over']['length']
				? Scene
				: Rules<One, Escapes>[Signal]
			: never
		: never
	: never;

/** The layers from bottom to top. */
export function layersOf({ under, focus, over }: Scene): readonly LayerKind[] {
	return focus === 'page' ? over : [...under, focus, ...over];
}

/** The same rules as `After`, for a scene that is only known while the app runs. */
export function nextScene(rules: EscapeRules, scene: Scene, signal: SceneSignal): Scene {
	const { over } = scene;
	switch (signal) {
		case 'open:dialog':
			return { under: upToFocus(scene), focus: 'dialog', over: [] };
		case 'open:popover':
			return { ...scene, over: ['popover'] };
		case 'close':
			return over.length > 0
				? { ...scene, over: over.slice(1) }
				: focusLast(scene.under, []);
		case 'escape': {
			const [above, below] = layersOf(scene).toReversed();
			const next = nextScene(rules, scene, 'close');
			return above && below && rules[below][above] === 'continue'
				? nextScene(rules, next, 'escape')
				: next;
		}
		case 'outside':
			return scene.focus === 'popover'
				? nextScene(rules, focusLast(scene.under, []), 'outside')
				: { ...scene, over: [] };
		case 'focus:up':
			return over.length > 0
				? { under: upToFocus(scene), focus: 'popover', over: over.slice(1) }
				: scene;
		case 'focus:down':
			return scene.focus === 'popover' ? focusLast(scene.under, ['popover', ...over]) : scene;
	}
}

function upToFocus({ under, focus }: Scene): readonly LayerKind[] {
	return focus === 'page' ? [] : [...under, focus];
}

function focusLast(layers: readonly LayerKind[], over: readonly 'popover'[]): Scene {
	const focus = layers.at(-1);
	return focus
		? { under: layers.slice(0, -1), focus, over }
		: { under: [], focus: 'page', over };
}
