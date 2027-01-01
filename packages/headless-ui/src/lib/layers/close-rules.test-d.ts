// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import { useDialog } from '../dialog/dialog.svelte.js';
import { usePopover } from '../popover/popover.svelte.js';
import type { CloseCause, DialogClosing, PopoverCloseCause, StackClosing } from './close-rules.js';
import type { LayerStack, PopoverLayer } from './stack.svelte.js';

type Equal<A, B> =
	(<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
const expectTrue = <T extends true>(): T | void => {};

expectTrue<Equal<Extract<CloseCause<'Dialog'>, 'user:outside' | 'user:swipe' | 'user:trigger'>, never>>();
expectTrue<Equal<Extract<CloseCause<'Sheet'>, 'user:swipe' | 'user:outside'>, 'user:outside'>>();
expectTrue<Equal<Extract<PopoverCloseCause, 'app:result' | 'app:reopen'>, never>>();

export function dialogs() {
	const dialog = useDialog<void, number>({
		onclose(closing) {
			// @ts-expect-error there is a result only with `app:result`
			closing.result;
			if (closing.cause === 'app:result') expectTrue<Equal<typeof closing.result, number>>();
			// @ts-expect-error only popovers have a trigger
			return closing.cause === 'user:trigger';
		}
	});
	// @ts-expect-error a result goes through `settle`
	dialog.dismissFor('app:result');
	// @ts-expect-error opening another layer never closes a dialog
	dialog.dismissFor('layers:other-opened');
}

export function popovers() {
	const popover = usePopover({
		outsideClick: 'close',
		focusOnOpen: 'stay',
		// @ts-expect-error a popover is never swiped away
		onclose: (cause) => cause === 'user:swipe'
	});
	// @ts-expect-error a popover has no result
	popover.closeFor('app:result');
}

// @ts-expect-error the result is missing
export const noResult: DialogClosing<number> = { cause: 'app:result' };
// @ts-expect-error a dismissed dialog has no result
export const both: DialogClosing<number> = { cause: 'user:escape', result: 1 };

export function layers(stack: LayerStack, popover: PopoverLayer) {
	stack.close(popover, { cause: 'user:outside' });
	// @ts-expect-error not something this layer takes
	stack.close(popover, { cause: 'user:swipe' });
	// @ts-expect-error a reason is required
	stack.close(popover);
}

/** A layer that does not take every cause the stack can give. */
export const deaf: PopoverLayer = {
	kind: 'popover',
	outsideClick: 'stay',
	contains: () => false,
	hide: () => {},
	// @ts-expect-error
	closed: (_: Exclude<StackClosing<'popover'>, { cause: unknown }> & { cause: 'user:escape' }) => {}
};
