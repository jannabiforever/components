// Type tests. `pnpm check` fails if a wrong use below stops being an error.
import type { ComponentProps } from 'svelte';
import type { Marker, MarkerButton, MarkerIcon, MarkerLink } from './index.js';

type MarkerInput = ComponentProps<typeof Marker>;
type LinkInput = ComponentProps<typeof MarkerLink>;
type ButtonInput = ComponentProps<typeof MarkerButton>;
type IconInput = ComponentProps<typeof MarkerIcon>;

declare const children: MarkerInput['children'];

({ children }) satisfies MarkerInput;
({ children, role: 'status', variant: 'separator', id: 'today' }) satisfies MarkerInput;
({ children, href: '/files', target: '_blank' }) satisfies LinkInput;
({ children, disabled: true, onclick: (event) => event.currentTarget.disabled }) satisfies ButtonInput;

// @ts-expect-error a marker needs content
({}) satisfies MarkerInput;
// @ts-expect-error unknown variant
({ children, variant: 'outline' }) satisfies MarkerInput;
// @ts-expect-error the text inside a separator role is never read
({ children, role: 'separator' }) satisfies MarkerInput;
// @ts-expect-error a plain marker goes nowhere
({ children, href: '/files' }) satisfies MarkerInput;
// @ts-expect-error a link needs a destination
({ children }) satisfies LinkInput;
// @ts-expect-error a possibly missing destination is not enough
({ children, href: undefined }) satisfies LinkInput;
// @ts-expect-error a role would hide that it is a link
({ children, href: '/files', role: 'status' }) satisfies LinkInput;
// @ts-expect-error a role would hide that it is a button
({ children, role: 'status' }) satisfies ButtonInput;
// @ts-expect-error an icon is hidden, so a name on it is never read
({ children, 'aria-label': 'Synced' }) satisfies IconInput;
