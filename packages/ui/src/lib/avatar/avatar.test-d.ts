import type { Snippet } from 'svelte';
import type { AvatarBadgeProps, AvatarGroupProps, AvatarProps } from './index.js';

declare const children: Snippet;

({ alt: 'Ada', fallback: 'AL' }) satisfies AvatarProps;
({ src: null, alt: '', fallback: children, size: 'lg', badge: children }) satisfies AvatarProps;
({ label: 'Online' }) satisfies AvatarBadgeProps;
({ label: 'Reviewers', size: 'sm', children }) satisfies AvatarGroupProps;

// @ts-expect-error a picture can always fail, so there must be a fallback
({ src: '/a.png', alt: 'Ada' }) satisfies AvatarProps;
// @ts-expect-error say who it is, or '' if the name is next to it
({ src: '/a.png', fallback: 'AL' }) satisfies AvatarProps;
// @ts-expect-error `alt` decides the name
({ alt: 'Ada', fallback: 'AL', 'aria-label': 'Someone else' }) satisfies AvatarProps;
// @ts-expect-error not a size
({ alt: 'Ada', fallback: 'AL', size: 'xl' }) satisfies AvatarProps;
// @ts-expect-error a coloured dot alone says nothing to a screen reader
({}) satisfies AvatarBadgeProps;
// @ts-expect-error a group needs a name
({ children }) satisfies AvatarGroupProps;
