import type { MessageScroller } from '@jannabiforever/headless-ui/message-scroller';
import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';
import type { IconButtonProps } from '../button/index.js';

/** The parts take what `of` decides away from the props, so neither can overrule the other. */
type Part<Decided extends object> = Omit<
	HTMLAttributes<HTMLDivElement>,
	Extract<keyof Decided, string> | 'children'
> & { children: Snippet };

export type MessageScrollerFrameProps = HTMLAttributes<HTMLDivElement> & {
	/** The viewport, and any `MessageScrollerButton`. */
	children: Snippet;
};

export type MessageScrollerViewportProps<Id extends string> = Part<
	MessageScroller<Id>['viewport']
> & {
	of: MessageScroller<Id>;
	/** One `MessageScrollerContent`. */
	children: Snippet;
};

export type MessageScrollerContentProps<Id extends string> = Part<
	MessageScroller<Id>['content']
> & {
	of: MessageScroller<Id>;
	/** A `MessageScrollerItem` for each message. */
	children: Snippet;
};

export type MessageScrollerItemProps<Id extends string> = Part<object> & {
	of: MessageScroller<Id>;
	/** Unique in the list, and always the same for the same message. */
	messageId: Id;
	/** The item starts a turn, so it moves near the top when it is added at the end. */
	anchor?: boolean | undefined;
};

export type MessageScrollerButtonProps<Id extends string> = Omit<
	IconButtonProps,
	Extract<keyof MessageScroller<Id>['endButton'], string> | 'children' | 'disabled'
> & {
	of: MessageScroller<Id>;
	/** The edge it scrolls to. `end` unless you say otherwise. */
	to?: 'start' | 'end' | undefined;
	/** Instead of the arrow. */
	children?: Snippet | undefined;
};
