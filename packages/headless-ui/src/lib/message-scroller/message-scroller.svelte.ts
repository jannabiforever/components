import { untrack } from 'svelte';
import { createAttachmentKey, type Attachment } from 'svelte/attachments';
import type { HTMLAttributes, HTMLButtonAttributes } from 'svelte/elements';
import { on } from 'svelte/events';
import { press } from '../press.svelte.js';
import {
	contentRules,
	nextFollowMode,
	type ContentChange,
	type FollowCause,
	type FollowMode
} from './rules.js';

/** Write any option that changes as a getter: `{ get autoScroll() { return streaming } }`. */
export type MessageScrollerOptions = {
	/** Names the scrolling area for screen readers, such as "Messages". */
	readonly label: string;
	/** Whether to follow new content while the reader is at the end. Scrolling up always stops it. */
	readonly autoScroll: boolean;
	/**
	 * Where a list opens. `last-anchor` shows the start of the last turn. The list opens again when
	 * every item is replaced, such as for another conversation. `end` unless you say otherwise.
	 */
	readonly defaultScrollPosition?: 'start' | 'end' | 'last-anchor' | undefined;
	/**
	 * What holds the reader's place when something above it changes size, such as older messages
	 * loading. `keep` does it the same way in every browser. `browser` leaves it to CSS scroll
	 * anchoring, which does nothing at the very top and is missing in some browsers. `keep` unless
	 * you say otherwise.
	 */
	readonly prepend?: 'keep' | 'browser' | undefined;
	/** How near an edge still counts as being there, in pixels. 8 unless you say otherwise. */
	readonly scrollEdgeThreshold?: number | undefined;
	/** Space between the edge and an item that was scrolled to, in pixels. 0 unless you say otherwise. */
	readonly scrollMargin?: number | undefined;
	/** How much of the item before a new turn stays in view, in pixels. 64 unless you say otherwise. */
	readonly scrollPreviousItemPeek?: number | undefined;
};

/**
 * `smooth` becomes `instant` if the reader asked for less motion. There is no `auto`, because then
 * the page's CSS would decide.
 */
export type MessageScrollBehavior = 'smooth' | 'instant';

export type ScrollToEdgeOptions = {
	/** `instant` unless you say otherwise. */
	behavior?: MessageScrollBehavior | undefined;
};

export type ScrollToMessageOptions = ScrollToEdgeOptions & {
	/** `nearest` does not move if the whole message is in view. `start` unless you say otherwise. */
	align?: 'start' | 'center' | 'end' | 'nearest' | undefined;
	/** Instead of the `scrollMargin` of the scroller. */
	scrollMargin?: number | undefined;
};

export type MessageItemOptions = {
	/**
	 * The item starts a turn, such as a message from the user. When it is added at the end, it moves
	 * near the top, which leaves room for the reply below it.
	 */
	anchor?: boolean | undefined;
};

type Edge = 'start' | 'end';

const idAttribute = 'data-message-id';
const anchorAttribute = 'data-scroll-anchor';

/** The scrolling area of a conversation. Make one with `useMessageScroller`. */
export class MessageScroller<Id extends string = string> {
	readonly #options: MessageScrollerOptions;

	#mode = $state<FollowMode>('free');
	#pending = $state(true);
	#canScrollToStart = $state(false);
	#canScrollToEnd = $state(false);
	#currentAnchorId = $state.raw<Id | null>(null);
	#visibleMessageIds = $state.raw<readonly Id[]>([]);

	#viewport: HTMLElement | undefined;
	#content: HTMLElement | undefined;
	/** Room below a new turn, so that it can reach the top before its reply is there. */
	#spacer: HTMLElement | undefined;
	readonly #buttons: { [Name in Edge]?: HTMLElement } = {};

	#items: readonly HTMLElement[] = [];
	#known: ReadonlySet<Id> = new Set();
	#turn: Id | undefined;
	/** The items in view, and how far each is from the top of the content. */
	#places: readonly (readonly [HTMLElement, number])[] = [];
	#position = 0;
	/** False while there is nothing to measure, such as inside a closed tab. */
	#measured = false;
	/** Our own smooth scroll is under way, so arriving at the end is not the reader's doing. */
	#gliding = false;

	// Made once, because a new attachment would start over.
	readonly #viewportKey = createAttachmentKey();
	readonly #contentKey = createAttachmentKey();
	readonly #buttonKey = createAttachmentKey();
	readonly #pressKey = createAttachmentKey();

	constructor(options: MessageScrollerOptions) {
		this.#options = options;
	}

	/** Whether it stays at the end as content grows. */
	get following() {
		return this.#mode === 'following';
	}

	/** Whether there is more above. */
	get canScrollToStart() {
		return this.#canScrollToStart;
	}

	/** Whether there is more below. Stays `false` while following. */
	get canScrollToEnd() {
		return this.#canScrollToEnd;
	}

	/** The turn being read: the last item with `anchor` that starts at or above the reading line. */
	get currentAnchorId() {
		return this.#currentAnchorId;
	}

	/** The items in view, from top to bottom. */
	get visibleMessageIds() {
		return this.#visibleMessageIds;
	}

	/**
	 * Spread it on the element that scrolls. That element needs a limited height, `overflow-y: auto`
	 * and block layout. It has `data-pending-scroll` until the list is at its opening position, to
	 * hide the jump after server rendering.
	 */
	get viewport() {
		return {
			role: 'region',
			'aria-label': this.#options.label,
			tabindex: 0,
			'data-pending-scroll': this.#pending ? '' : undefined,
			[this.#viewportKey]: this.#attachViewport
		} satisfies HTMLAttributes<HTMLElement> & Record<`data-${string}`, unknown>;
	}

	/** Spread it on the only child of the viewport, which holds the items. */
	get content() {
		return {
			role: 'log',
			// Reads out new messages, but not every word that streams into one.
			'aria-relevant': 'additions',
			[this.#contentKey]: this.#attachContent
		} satisfies HTMLAttributes<HTMLElement>;
	}

	/**
	 * Spread it on each item. `id` must be unique in the list and stay the same for the same message,
	 * or the message counts as a new one.
	 */
	item(id: Id, { anchor = false }: MessageItemOptions = {}) {
		return { [idAttribute]: id, [anchorAttribute]: anchor ? '' : undefined };
	}

	/** Spread it on a `<button>` that scrolls to the start. It is inert when already there. */
	get startButton() {
		return this.#button('start', this.#canScrollToStart, this.#attachStart, this.#pressStart);
	}

	/** Spread it on a `<button>` that scrolls to the end. It is inert when already there. */
	get endButton() {
		return this.#button('end', this.#canScrollToEnd, this.#attachEnd, this.#pressEnd);
	}

	/** Scrolls to the start. `false` if the list is not on the page. */
	scrollToStart(options: ScrollToEdgeOptions = {}): boolean {
		this.#sync();
		if (!this.#measured) return false;
		this.#cause('app:jumped');
		this.#scroll(0, options.behavior);
		return true;
	}

	/** Scrolls to the end, and follows from there with `autoScroll`. `false` if the list is not on the page. */
	scrollToEnd(options: ScrollToEdgeOptions = {}): boolean {
		this.#sync();
		if (!this.#measured) return false;
		this.#cause('app:scrolled-to-end');
		this.#scroll(this.#end(), options.behavior);
		return true;
	}

	/**
	 * Scrolls to a message, and stops following. `false` if the message is not on the page. After
	 * adding one, wait for `tick()` first.
	 */
	scrollToMessage(id: Id, options: ScrollToMessageOptions = {}): boolean {
		this.#sync();
		const viewport = this.#viewport;
		const item = this.#find(id);
		if (!viewport || !item || !this.#measured) return false;

		const margin = options.scrollMargin ?? this.#margin;
		const top = this.#top(item);
		const height = item.getBoundingClientRect().height;
		const atStart = top - margin;
		const atEnd = top + height + margin - viewport.clientHeight;
		const position = this.#position;
		const target = {
			start: atStart,
			center: top + height / 2 - viewport.clientHeight / 2,
			end: atEnd,
			// Between the two, all of it is in view, or it fills the view.
			nearest: Math.max(Math.min(atStart, atEnd), Math.min(position, Math.max(atStart, atEnd)))
		}[options.align ?? 'start'];

		this.#cause('app:jumped');
		this.#scroll(target, options.behavior);
		return true;
	}

	get #margin() {
		return this.#options.scrollMargin ?? 0;
	}

	get #threshold() {
		return this.#options.scrollEdgeThreshold ?? 8;
	}

	get #turnMargin() {
		return this.#margin + (this.#options.scrollPreviousItemPeek ?? 64);
	}

	#button(
		edge: Edge,
		active: boolean,
		attach: Attachment<HTMLElement>,
		pressAttachment: Attachment<HTMLButtonElement>
	) {
		return {
			type: 'button',
			inert: !active,
			'data-edge': edge,
			'data-active': active ? 'true' : 'false',
			[this.#buttonKey]: attach,
			[this.#pressKey]: pressAttachment
		} satisfies HTMLButtonAttributes & Record<`data-${string}`, unknown>;
	}

	readonly #pressStart = press<HTMLButtonElement>(() => ({
		onpress: () => this.scrollToStart({ behavior: 'smooth' })
	}));
	readonly #pressEnd = press<HTMLButtonElement>(() => ({
		onpress: () => this.scrollToEnd({ behavior: 'smooth' })
	}));
	readonly #attachStart: Attachment<HTMLElement> = (node) => this.#holdButton('start', node);
	readonly #attachEnd: Attachment<HTMLElement> = (node) => this.#holdButton('end', node);

	#holdButton(edge: Edge, node: HTMLElement) {
		this.#buttons[edge] = node;
		return () => {
			if (this.#buttons[edge] === node) delete this.#buttons[edge];
		};
	}

	readonly #attachViewport: Attachment<HTMLElement> = (node) => {
		const spacer = document.createElement('div');
		spacer.ariaHidden = 'true';
		spacer.style.flex = 'none';
		node.append(spacer);
		this.#viewport = node;
		this.#spacer = spacer;

		$effect(() => {
			// Two scripts holding the same place would move it twice.
			node.style.overflowAnchor = this.#options.prepend === 'browser' ? 'auto' : 'none';
		});
		$effect(() => {
			void this.#options.autoScroll;
			untrack(() => {
				this.#sync();
				if (this.#measured) this.#placed();
			});
		});

		let touch: Touch | undefined;
		const stop = [
			on(node, 'scroll', () => {
				if (!this.#measured || node.clientHeight === 0) return;
				this.#noticeReader();
				this.#report();
			}),
			on(node, 'scrollend', () => (this.#gliding = false)),
			// Following moves the position on every change, which ends the browser's own smooth scroll
			// before it gets anywhere. So let go when the reader starts, not once it has moved.
			on(node, 'wheel', (event) => {
				if (event.deltaY < 0 && !event.ctrlKey) this.#startUp(event);
			}, { passive: true }),
			on(node, 'keydown', (event) => {
				const up =
					['ArrowUp', 'PageUp', 'Home'].includes(event.key) || (event.key === ' ' && event.shiftKey);
				if (up && !usesKeys(event.target)) this.#startUp(event);
			}),
			on(node, 'touchstart', ({ touches }) => (touch = touches[0]), { passive: true }),
			on(node, 'touchmove', (event) => {
				const now = event.touches[0];
				if (!touch || !now || event.touches.length > 1) return;
				const down = now.clientY - touch.clientY;
				if (down > 3 && down > Math.abs(now.clientX - touch.clientX)) this.#startUp(event);
			}, { passive: true }),
			// These cut a smooth scroll short, and older browsers have no `scrollend`.
			...(['wheel', 'touchmove', 'pointerdown', 'keydown'] as const).map((type) =>
				on(node, type, () => (this.#gliding = false), { passive: true })
			)
		];
		const observer = new ResizeObserver(() => this.#sync());
		observer.observe(node);

		return () => {
			observer.disconnect();
			for (const off of stop) off();
			spacer.remove();
			this.#viewport = this.#spacer = undefined;
			this.#forget();
		};
	};

	readonly #attachContent: Attachment<HTMLElement> = (node) => {
		this.#content = node;
		const resize = new ResizeObserver(() => this.#sync());
		resize.observe(node);
		// Swapping an item for another of the same height does not resize the content.
		const mutation = new MutationObserver(() => this.#sync());
		mutation.observe(node, { childList: true });
		return () => {
			resize.disconnect();
			mutation.disconnect();
			this.#content = undefined;
			this.#forget();
		};
	};

	#forget() {
		this.#measured = false;
		this.#gliding = false;
		this.#items = [];
		this.#places = [];
		this.#known = new Set();
		this.#turn = undefined;
	}

	/** Catches up with whatever changed on the page since the last time. */
	#sync() {
		const viewport = this.#viewport;
		const content = this.#content;
		if (!viewport || !content || viewport.clientHeight === 0) {
			this.#measured = false;
			return;
		}
		if (this.#measured) this.#noticeReader();
		this.#items = [...content.querySelectorAll<HTMLElement>(`[${idAttribute}]`)];
		const ids = this.#items.map((item) => this.#id(item));

		if (!ids.some((id) => this.#known.has(id))) {
			this.#open();
		} else {
			const turn = this.#newTurn();
			if (turn) this.#turn = this.#id(turn);
			this.#makeRoom();
			this.#change(turn ? 'new-turn' : 'resize');
		}
		this.#known = new Set(ids);
		this.#measured = true;
		this.#report();
	}

	#open() {
		this.#turn = undefined;
		this.#makeRoom();
		const opening = this.#options.defaultScrollPosition ?? 'end';
		const anchor =
			opening === 'last-anchor' ? this.#items.findLast((item) => isAnchor(item)) : undefined;
		if (opening === 'start') this.#moveTo(0);
		else this.#moveTo(anchor ? this.#turnPosition(anchor) : this.#end());
		this.#placed();
		this.#pending = false;
	}

	#change(change: ContentChange) {
		switch (contentRules[this.#mode][change]) {
			case 'show-turn': {
				const turn = this.#turn === undefined ? undefined : this.#find(this.#turn);
				if (turn) this.#moveTo(this.#turnPosition(turn));
				this.#placed();
				break;
			}
			case 'go-to-end':
				this.#moveTo(this.#end());
				break;
			case 'keep-place': {
				if (this.#options.prepend === 'browser') break;
				const place = this.#places.find(([item]) => this.#items.includes(item));
				if (!place) break;
				const shift = this.#top(place[0]) - place[1];
				// A viewport that was hidden may have lost its position.
				if (!this.#measured || Math.abs(shift) >= 0.5) this.#moveTo(this.#position + shift);
			}
		}
	}

	/** The last anchor among the items added after every item that was already there. */
	#newTurn() {
		for (let i = this.#items.length - 1; i >= 0; i--) {
			const item = this.#items[i];
			if (!item || this.#known.has(this.#id(item))) return;
			if (isAnchor(item)) return item;
		}
		return;
	}

	/** Sizes the spacer so that the last new turn can just reach its place near the top. */
	#makeRoom() {
		const viewport = this.#viewport;
		const spacer = this.#spacer;
		if (!viewport || !spacer) return;
		const turn = this.#turn === undefined ? undefined : this.#find(this.#turn);
		const contentEnd = this.#top(spacer) + parseFloat(getComputedStyle(viewport).paddingBottom);
		const room = turn ? this.#turnPosition(turn) + viewport.clientHeight - contentEnd : 0;
		const height = `${Math.max(0, room)}px`;
		if (spacer.style.height !== height) spacer.style.height = height;
	}

	#turnPosition(item: HTMLElement) {
		return Math.max(0, this.#top(item) - this.#turnMargin);
	}

	/** Tells the reader's scrolling from ours, whether it came from a wheel, touch, key or scrollbar. */
	#noticeReader() {
		const viewport = this.#viewport;
		if (!viewport) return;
		const position = viewport.scrollTop;
		const moved = position - this.#position;
		const left = this.#end() - position;
		this.#position = position;
		// At the very end, a move up is the browser's: the content shrank, or bounced back.
		if (moved < -0.5 && left > 1) this.#cause('reader:moved-up');
		else if (moved > 0.5 && left <= this.#threshold && !this.#gliding)
			this.#cause('reader:reached-end');
	}

	/** The reader began to scroll up, unless something inside the messages scrolls instead. */
	#startUp(event: Event) {
		const viewport = this.#viewport;
		if (!viewport || !this.#measured || event.defaultPrevented || viewport.scrollTop <= 0) return;
		let inner = event.target instanceof Element ? event.target : null;
		for (; inner && inner !== viewport; inner = inner.parentElement) {
			if (inner.scrollTop > 0 && /auto|scroll/.test(getComputedStyle(inner).overflowY)) return;
		}
		this.#cause('reader:moved-up');
		this.#report();
	}

	#placed() {
		const atEnd = this.#end() - this.#position <= this.#threshold;
		this.#cause(atEnd ? 'scroller:placed-at-end' : 'scroller:placed-above-end');
		this.#report();
	}

	#cause(cause: FollowCause) {
		this.#mode = nextFollowMode(cause, this.#options.autoScroll);
	}

	#scroll(target: number, behavior: MessageScrollBehavior = 'instant') {
		const viewport = this.#viewport;
		if (!viewport) return;
		const top = Math.max(0, Math.min(target, this.#end()));
		const smooth =
			behavior === 'smooth' && !matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (smooth && Math.abs(top - this.#position) >= 1) {
			this.#gliding = true;
			viewport.scrollTo({ top, behavior: 'smooth' });
		} else this.#moveTo(top);
		this.#report();
	}

	#moveTo(top: number) {
		const viewport = this.#viewport;
		if (!viewport) return;
		this.#gliding = false;
		viewport.scrollTo({ top, behavior: 'instant' });
		// The browser may round or limit it.
		this.#position = viewport.scrollTop;
	}

	/** Works out what is in view. */
	#report() {
		const viewport = this.#viewport;
		if (!viewport) return;
		const items = this.#items;
		const position = this.#position;
		const bottom = position + viewport.clientHeight;

		const places: [HTMLElement, number][] = [];
		for (let i = firstIndex(items, (item) => this.#bottom(item) > position); i < items.length; i++) {
			const item = items[i];
			if (!item) break;
			const top = this.#top(item);
			if (top >= bottom) break;
			places.push([item, top]);
		}
		this.#places = places;
		const visible = places.map(([item]) => this.#id(item));
		if (
			visible.length !== this.#visibleMessageIds.length ||
			visible.some((id, i) => id !== this.#visibleMessageIds[i])
		)
			this.#visibleMessageIds = visible;

		// One pixel lower, because positions are rounded.
		const line = position + this.#turnMargin + 1;
		let i = firstIndex(items, (item) => this.#top(item) > line) - 1;
		while (i >= 0 && !isAnchor(items[i])) i--;
		const anchor = items[i];
		this.#currentAnchorId = anchor ? this.#id(anchor) : null;

		const canScrollToStart = position > this.#threshold;
		const canScrollToEnd = !this.following && this.#end() - position > this.#threshold;
		if (!canScrollToStart) this.#keepFocus('start');
		if (!canScrollToEnd) this.#keepFocus('end');
		this.#canScrollToStart = canScrollToStart;
		this.#canScrollToEnd = canScrollToEnd;
	}

	/** A button that turns inert loses focus, so hand it to the messages first. */
	#keepFocus(edge: Edge) {
		const button = this.#buttons[edge];
		if (button && button === button.ownerDocument.activeElement)
			this.#viewport?.focus({ preventScroll: true });
	}

	#end() {
		const viewport = this.#viewport;
		return viewport ? viewport.scrollHeight - viewport.clientHeight : 0;
	}

	/** How far an element is from the top of the scrolled content. */
	#top(element: HTMLElement) {
		const viewport = this.#viewport;
		if (!viewport) return 0;
		return (
			element.getBoundingClientRect().top -
			viewport.getBoundingClientRect().top -
			viewport.clientTop +
			viewport.scrollTop
		);
	}

	#bottom(element: HTMLElement) {
		return this.#top(element) + element.getBoundingClientRect().height;
	}

	#find(id: Id) {
		return this.#items.findLast((item) => this.#id(item) === id);
	}

	/** `item` is the only thing that writes this attribute, and it takes an `Id`. */
	#id(item: HTMLElement) {
		return item.getAttribute(idAttribute) as Id;
	}
}

function isAnchor(item: HTMLElement | undefined) {
	return item?.hasAttribute(anchorAttribute) ?? false;
}

/** Whether the element does something of its own with arrow keys, so they do not scroll. */
function usesKeys(target: EventTarget | null) {
	return (
		target instanceof HTMLElement &&
		(target.isContentEditable || target.matches('input, textarea, select, audio, video'))
	);
}

/** The index of the first item that passes, when all the ones after it do too. */
function firstIndex(items: readonly HTMLElement[], passes: (item: HTMLElement) => boolean) {
	let low = 0;
	let high = items.length;
	while (low < high) {
		const middle = (low + high) >> 1;
		const item = items[middle];
		if (item && passes(item)) high = middle;
		else low = middle + 1;
	}
	return low;
}

/**
 * The scrolling area of a conversation. It opens at the right place, follows a reply as it streams
 * in, and holds the reader's place when older messages load.
 *
 * ```svelte
 * <script lang="ts">
 * 	const chat = useMessageScroller<Message['id']>({ label: 'Messages', autoScroll: true });
 * </script>
 *
 * <div {...chat.viewport} style="height: 20rem; overflow-y: auto">
 * 	<div {...chat.content}>
 * 		{#each messages as message (message.id)}
 * 			<div {...chat.item(message.id, { anchor: message.role === 'user' })}>{message.text}</div>
 * 		{/each}
 * 	</div>
 * </div>
 * <button {...chat.endButton}>Latest</button>
 * ```
 */
export function useMessageScroller<Id extends string = string>(options: MessageScrollerOptions) {
	return new MessageScroller<Id>(options);
}
