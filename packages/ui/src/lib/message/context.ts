import { getContext, setContext } from 'svelte';
import type { MessageAlign } from './types.js';

type Placement = { readonly from: 'group' | 'message'; readonly align: MessageAlign };

const key = Symbol('message placement');

/** Pass an object with an `align` getter, so that later changes are seen. */
export const setPlacement = (placement: Placement): Placement => setContext(key, placement);

/** The nearest `Message` or `MessageGroup` around this component. */
export const getPlacement = (): Placement | undefined => getContext(key);
