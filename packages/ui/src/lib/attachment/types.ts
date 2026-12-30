import type { Snippet } from 'svelte';
import type {
	ClassValue,
	HTMLAnchorAttributes,
	HTMLAttributes,
	HTMLButtonAttributes
} from 'svelte/elements';

/**
 * Where the file is in its upload. The app owns this value; the component only shows it.
 *
 * - `idle`: picked, not sent yet (dashed border)
 * - `uploading`, `processing`: work is going on (the title shimmers, an image is dimmed)
 * - `error`: failed (destructive colours; say why in `AttachmentDescription`)
 * - `done`: ready to use
 */
export type AttachmentState = 'idle' | 'uploading' | 'processing' | 'error' | 'done';
export type AttachmentSize = 'default' | 'sm' | 'xs';
export type AttachmentOrientation = 'horizontal' | 'vertical';
export type AttachmentMediaVariant = 'icon' | 'image';

/** Native attributes, with `class` widened to what Svelte accepts and `children` required. */
type Part<Attributes> = Omit<Attributes, 'class' | 'children'> & {
	class?: ClassValue | undefined;
	children: Snippet;
};

export type AttachmentProps = Part<HTMLAttributes<HTMLDivElement>> & {
	/** @default 'done' */
	state?: AttachmentState | undefined;
	/** @default 'default' */
	size?: AttachmentSize | undefined;
	/** @default 'horizontal' */
	orientation?: AttachmentOrientation | undefined;
};

export type AttachmentMediaProps = Part<HTMLAttributes<HTMLDivElement>> & {
	/** `image` crops the `<img>` inside to fill the box. @default 'icon' */
	variant?: AttachmentMediaVariant | undefined;
};

export type AttachmentContentProps = Part<HTMLAttributes<HTMLDivElement>>;
export type AttachmentTitleProps = Part<HTMLAttributes<HTMLSpanElement>>;
export type AttachmentDescriptionProps = Part<HTMLAttributes<HTMLSpanElement>>;
export type AttachmentActionsProps = Part<HTMLAttributes<HTMLDivElement>>;

/** An icon button, so its name is required: "Remove report.pdf", not only "Remove". */
export type AttachmentActionProps = Omit<Part<HTMLButtonAttributes>, 'aria-label' | 'aria-labelledby'> & {
	label: string;
};

/** The trigger covers the whole card and has no content, so its name is required. */
type Overlay<Attributes> = Omit<Attributes, 'class' | 'children' | 'aria-label' | 'aria-labelledby'> & {
	class?: ClassValue | undefined;
	label: string;
};

export type AttachmentTriggerProps = Overlay<HTMLButtonAttributes>;
export type AttachmentLinkTriggerProps = Omit<Overlay<HTMLAnchorAttributes>, 'href'> & {
	href: string;
};

/**
 * How a keyboard user reaches the attachments that are scrolled out of view.
 *
 * Browsers disagree on whether a scrolling box is a Tab stop by itself, so the app has to say:
 *
 * - `items`: Tab goes to the triggers and actions inside, which scrolls them into view.
 *   The row itself is never a Tab stop.
 * - `row`: nothing inside takes focus, so the row is a Tab stop and the arrow keys scroll it.
 *   It then needs a name.
 */
export type AttachmentGroupProps = Omit<
	Part<HTMLAttributes<HTMLDivElement>>,
	'aria-label' | 'aria-labelledby' | 'role' | 'tabindex'
> &
	(
		| { keyboard: 'items'; label?: string | undefined }
		| { keyboard: 'row'; label: string }
	);
