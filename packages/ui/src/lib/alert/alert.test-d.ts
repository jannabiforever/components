import type { Snippet } from 'svelte';
import type { AlertProps } from './alert.js';

declare const children: Snippet;

({ announce: 'off', children }) satisfies AlertProps;
({ announce: 'polite', variant: 'destructive', icon: children, children }) satisfies AlertProps;
({ announce: 'assertive', id: 'a', 'data-test': 1, onclick() {}, children }) satisfies AlertProps;

// @ts-expect-error announcing or not has to be stated
({ children }) satisfies AlertProps;
// @ts-expect-error an empty alert says nothing
({ announce: 'off' }) satisfies AlertProps;
// @ts-expect-error not a variant
({ announce: 'off', variant: 'warning', children }) satisfies AlertProps;
// @ts-expect-error `announce` decides the role
({ announce: 'off', role: 'alert', children }) satisfies AlertProps;
// @ts-expect-error `announce` decides whether changes are read
({ announce: 'off', 'aria-live': 'assertive', children }) satisfies AlertProps;
