// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import { press, type ActionProps, type PressOptions } from '@jannabiforever/headless-ui';
import type { Attachment } from 'svelte/attachments';
import { Context, Data, Effect } from 'effect';
import { effectPress, type EffectPressHandler } from './index.js';

type Equal<A, B> =
	(<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
const expectTrue = <T extends true>(): T | void => {};

class Offline extends Data.TaggedError('Offline')<{}> {}
class Conflict extends Data.TaggedError('Conflict')<{}> {}
class Drafts extends Context.Service<Drafts, { readonly count: number }>()('Drafts') {}

declare const save: Effect.Effect<void, Offline | Conflict>;
declare const saveWithService: Effect.Effect<void, never, Drafts>;

export function accepted() {
	effectPress({
		whilePending: 'ignore',
		run: () =>
			save.pipe(Effect.catchTags({ Offline: () => Effect.void, Conflict: () => Effect.void }))
	});
	effectPress({
		whilePending: 'restart',
		run: () => saveWithService.pipe(Effect.provideService(Drafts, { count: 1 }))
	});

	// The press is typed without annotations.
	effectPress({
		whilePending: 'ignore',
		run(press) {
			expectTrue<Equal<typeof press.currentTarget, Element>>();
			expectTrue<Equal<typeof press.event, MouseEvent>>();
			return Effect.void;
		}
	});

	// It fits headless-ui's `onpress`, with or without a specific element.
	const any = effectPress({ whilePending: 'ignore', run: () => Effect.void });
	const button = effectPress<HTMLButtonElement>({
		whilePending: 'ignore',
		run: (press) => Effect.sync(() => press.currentTarget.form)
	});
	const props: ActionProps<HTMLButtonElement> = { onpress: any.onpress };
	const options: PressOptions<HTMLButtonElement> = { onpress: button.onpress };
	const attachments: Attachment<HTMLButtonElement>[] = [
		press(() => ({ onpress: any.onpress })),
		press(() => ({ onpress: button.onpress }))
	];
	return { props, options, attachments };
}

export function rejected() {
	// @ts-expect-error what a second press does must be stated
	effectPress({ run: () => Effect.void });

	// @ts-expect-error not a known choice
	effectPress({ whilePending: 'queue', run: () => Effect.void });

	// @ts-expect-error neither error is handled
	effectPress({ whilePending: 'ignore', run: () => save });

	// @ts-expect-error Conflict is not handled
	const conflict: EffectPressHandler = () => save.pipe(Effect.catchTag('Offline', () => Effect.void));

	// @ts-expect-error Drafts is not provided
	effectPress({ whilePending: 'ignore', run: () => saveWithService });

	// @ts-expect-error a promise is not an Effect
	effectPress({ whilePending: 'ignore', run: async () => {} });

	const button = effectPress<HTMLButtonElement>({
		whilePending: 'ignore',
		run: () => Effect.void
	});
	// @ts-expect-error a handler for buttons does not fit a link
	const link: ActionProps<HTMLAnchorElement> = { onpress: button.onpress };

	// @ts-expect-error nor can it be attached to one
	const attachment: Attachment<HTMLAnchorElement> = press(() => ({ onpress: button.onpress }));

	// @ts-expect-error `pending` is read-only
	button.pending = true;
	return { conflict, link, attachment };
}
