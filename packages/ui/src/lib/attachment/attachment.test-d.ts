import type { ComponentProps, Snippet } from 'svelte';
import type {
	AttachmentAction,
	AttachmentGroup,
	AttachmentLinkTrigger,
	AttachmentState,
	AttachmentTrigger
} from './index.js';

declare const children: Snippet;

// A state that does not exist
// @ts-expect-error
'failed' satisfies AttachmentState;

// Controls without text need a name
({ 'aria-label': 'Remove report.pdf', children }) satisfies ComponentProps<typeof AttachmentAction>;
// @ts-expect-error
({ children }) satisfies ComponentProps<typeof AttachmentAction>;
({ 'aria-label': 'Open report.pdf' }) satisfies ComponentProps<typeof AttachmentTrigger>;
// @ts-expect-error
({}) satisfies ComponentProps<typeof AttachmentTrigger>;

// A link needs somewhere to go
({ href: '/report.pdf', 'aria-label': 'Open' }) satisfies ComponentProps<typeof AttachmentLinkTrigger>;
// @ts-expect-error
({ 'aria-label': 'Open' }) satisfies ComponentProps<typeof AttachmentLinkTrigger>;

// A group says how the keyboard reaches what is out of view, and a row that takes focus has a name
({ keyboard: 'items', children }) satisfies ComponentProps<typeof AttachmentGroup>;
({ keyboard: 'row', 'aria-label': 'Files', children }) satisfies ComponentProps<typeof AttachmentGroup>;
// @ts-expect-error
({ children }) satisfies ComponentProps<typeof AttachmentGroup>;
// @ts-expect-error
({ keyboard: 'row', children }) satisfies ComponentProps<typeof AttachmentGroup>;

// Inline callbacks keep their type in both forms
({
	keyboard: 'items',
	children,
	onscroll: (event) => event.currentTarget.scrollLeft satisfies number
}) satisfies ComponentProps<typeof AttachmentGroup>;
