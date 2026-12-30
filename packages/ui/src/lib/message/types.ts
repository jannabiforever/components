import type { Snippet } from 'svelte';
import type { HTMLAttributes } from 'svelte/elements';

/** Follows the writing direction, so `end` is the left side in RTL text. */
export type MessageAlign = 'start' | 'end';

type DivProps = Omit<HTMLAttributes<HTMLDivElement>, 'children'> & { children: Snippet };

/**
 * `align` is only seen, not read out. When nothing else says who wrote the message,
 * put the name in `header`, inside `VisuallyHidden` if it should not show.
 */
export type MessageProps = DivProps & {
	/** The writer's side. Defaults to `start`. Inside a `MessageGroup`, the group's side is used instead. */
	align?: MessageAlign | undefined;
	/** Level with the bottom of the message, above the footer. */
	avatar?: Snippet | undefined;
	/** Above the message, such as the sender's name. */
	header?: Snippet | undefined;
	/** Below the message, such as a read status or actions. */
	footer?: Snippet | undefined;
};

/** Consecutive messages from one sender. Those without an avatar stay in line with those that have one. */
export type MessageGroupProps = DivProps & {
	align?: MessageAlign | undefined;
};
