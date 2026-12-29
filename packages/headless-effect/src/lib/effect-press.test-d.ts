// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { ActionProps, PressOptions } from '@jannabiforever/headless-ui';
import { Context, Data, Effect } from 'effect';
import { effectPress } from './index.js';

type Equal<A, B> =
	(<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
const expectTrue = <T extends true>(): T | void => {};

class Offline extends Data.TaggedError('Offline')<{}> {}
class Conflict extends Data.TaggedError('Conflict')<{}> {}
class Drafts extends Context.Service<Drafts, { readonly count: number }>()('Drafts') {}

declare const save: Effect.Effect<void, Offline | Conflict>;
declare const saveWithService: Effect.Effect<void, never, Drafts>;

export function accepted() {
	effectPress(() =>
		save.pipe(Effect.catchTags({ Offline: () => Effect.void, Conflict: () => Effect.void }))
	);
	effectPress(() => saveWithService.pipe(Effect.provideService(Drafts, { count: 1 })));

	// The press is typed without annotations, and `input` narrows `event`.
	effectPress((press) => {
		expectTrue<Equal<typeof press.currentTarget, Element>>();
		if (press.input === 'keyboard') expectTrue<Equal<typeof press.event, KeyboardEvent>>();
		return Effect.void;
	});

	// It fits headless-ui's `onpress`, with or without a specific element.
	const any = effectPress(() => Effect.void);
	const button = effectPress<HTMLButtonElement>((press) =>
		Effect.sync(() => press.currentTarget.form)
	);
	const props: ActionProps<HTMLButtonElement> = { onpress: any.onpress };
	const options: PressOptions<HTMLButtonElement> = { onpress: button.onpress };
	return { props, options };
}

export function rejected() {
	// @ts-expect-error neither error is handled
	effectPress(() => save);

	// @ts-expect-error Conflict is not handled
	effectPress(() => save.pipe(Effect.catchTag('Offline', () => Effect.void)));

	// @ts-expect-error Drafts is not provided
	effectPress(() => saveWithService);

	// @ts-expect-error a promise is not an Effect
	effectPress(async () => {});

	const button = effectPress<HTMLButtonElement>(() => Effect.void);
	// @ts-expect-error a handler for buttons does not fit a link
	const link: ActionProps<HTMLAnchorElement> = { onpress: button.onpress };

	// @ts-expect-error `pending` is read-only
	button.pending = true;
	return link;
}
