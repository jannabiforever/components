import type { Component } from 'svelte';

/** The prop every registered dialog receives. Its parameter is the type of the dialog's result. */
export type DialogProps<Result = void> = { readonly close: (result: Result) => void };

type AnyDialog = Component<any>;
type PropsOf<D> = D extends Component<infer P extends Record<string, any>, any, any> ? P : never;
type OwnProps<D> = Omit<PropsOf<D>, 'close'>;
export type ResultOf<D> = PropsOf<D> extends { readonly close: (result: infer R) => void } ? R : never;
type Args<P> = {} extends P ? [props?: P] : [props: P];

/** Rejects a component without a `close` prop. */
type Checked<Defs> = { [K in keyof Defs]: PropsOf<Defs[K]> extends DialogProps<never> ? Defs[K] : DialogProps<never> };

export type Dialogs<Defs> = {
	open<K extends keyof Defs>(key: K, ...args: Args<OwnProps<Defs[K]>>): Promise<ResultOf<Defs[K]> | undefined>;
};
export declare function createDialogs<const Defs extends Record<string, AnyDialog>>(defs: Defs & Checked<Defs>): Dialogs<Defs>;
