// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { ButtonProps, IconButtonProps } from '../button/index.js';
import type { Collapsible, CollapsibleContentProps, CollapsibleTriggerProps } from './index.js';

type Is<A, B extends A> = B;

declare const files: Collapsible;
// Any of our buttons can be the trigger.
files.trigger satisfies Omit<ButtonProps, 'children'>;
files.trigger satisfies Omit<IconButtonProps, 'children' | 'label'>;

// `of` is required, so a part cannot be left without what it belongs to.
// @ts-expect-error
export type A = Is<CollapsibleTriggerProps, Omit<CollapsibleTriggerProps, 'of'>>;
// @ts-expect-error
export type B = Is<CollapsibleContentProps, Omit<CollapsibleContentProps, 'of'>>;

// `of` decides these.
// @ts-expect-error
export type C = CollapsibleTriggerProps['disabled'];
// @ts-expect-error
export type D = CollapsibleTriggerProps['aria-expanded'];
// @ts-expect-error
export type E = CollapsibleContentProps['hidden'];
// @ts-expect-error
export type F = CollapsibleContentProps['id'];

// Attachments still pass through.
export type G = Is<NonNullable<CollapsibleTriggerProps[symbol]>, NonNullable<ButtonProps[symbol]>>;
