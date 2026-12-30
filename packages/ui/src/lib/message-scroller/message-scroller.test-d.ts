// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { MessageScrollerButtonProps, MessageScrollerItemProps, MessageScrollerViewportProps } from './index.js';

type Id = `m${number}`;
type Is<A, B extends A> = B;

// The id must be one of this list's.
// @ts-expect-error
export type A = Is<MessageScrollerItemProps<Id>['messageId'], 'other'>;

// The button has only an icon, so it needs a name.
// @ts-expect-error
export type B = Is<MessageScrollerButtonProps<Id>, Omit<MessageScrollerButtonProps<Id>, 'label'>>;

// `of` decides these.
// @ts-expect-error
export type C = MessageScrollerViewportProps<Id>['role'];
// @ts-expect-error
export type D = MessageScrollerButtonProps<Id>['inert'];
