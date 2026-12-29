import { createDialogs } from './registry.js';
import { dialogs } from './app.js';
import NotDialog from './NotDialog.svelte';
type Equal<A, B> = (<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
const t = <T extends true>(): T | void => {};
export async function f() {
	const a = await dialogs.open('confirm', { title: 'x' });
	t<Equal<typeof a, boolean | undefined>>();
	const b = await dialogs.open('rename', { name: 'x' });
	t<Equal<typeof b, { name: string } | undefined>>();
	await dialogs.open('about');
	// @ts-expect-error unknown key
	dialogs.open('confrim', { title: 'x' });
	// @ts-expect-error missing props
	dialogs.open('confirm');
	// @ts-expect-error wrong prop type
	dialogs.open('confirm', { title: 1 });
	// @ts-expect-error close is supplied by the registry
	dialogs.open('confirm', { title: 'x', close: () => {} });
	// @ts-expect-error no close prop
	createDialogs({ bad: NotDialog });
}
