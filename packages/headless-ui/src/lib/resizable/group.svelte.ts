import { getContext, setContext } from 'svelte';
import type { Attachment } from 'svelte/attachments';
import { on } from 'svelte/events';
import {
	layoutOf,
	moveForKey,
	moveHandle,
	toPixels,
	type BelowMin,
	type MeasuredPanel,
	type PanelSize,
	type ResizableOrientation
} from './rules.js';
import type { PanelLayout } from './types.js';

type GroupOptions = {
	readonly orientation: ResizableOrientation;
	readonly step: PanelSize;
};

/** What a panel tells its group. `layout` is read and written. */
export type GroupPanel = {
	layout: PanelLayout;
	readonly id: string;
	readonly defaultSize: PanelSize;
	readonly minSize: PanelSize;
	readonly maxSize: PanelSize | undefined;
	readonly belowMin: BelowMin;
	readonly onsizechange: ((layout: PanelLayout) => void) | undefined;
	readonly onsizecommit: ((layout: PanelLayout) => void) | undefined;
};

type Measured = {
	readonly panels: readonly GroupPanel[];
	readonly sizes: readonly MeasuredPanel[];
	/** How many panels are before the handle. */
	readonly handle: number;
	readonly group: number;
	readonly layouts: readonly PanelLayout[];
};

const key = Symbol('resizable group');

export class ResizableGroup {
	readonly #options: () => GroupOptions;
	readonly #panels = new Map<Element, GroupPanel>();
	#observer: ResizeObserver | undefined;
	/** Goes up when a panel changes size, for the values a handle reports. */
	#resizes = $state(0);

	constructor(options: () => GroupOptions) {
		this.#options = options;
	}

	get orientation() {
		return this.#options().orientation;
	}

	panel(panel: GroupPanel): Attachment<HTMLElement> {
		return (element) => {
			this.#observer ??= new ResizeObserver(() => this.#resizes++);
			this.#panels.set(element, panel);
			this.#observer.observe(element);
			return () => {
				this.#panels.delete(element);
				this.#observer?.unobserve(element);
			};
		};
	}

	/** What a handle says about the panel before it. Empty until the browser has measured it. */
	values(handle: HTMLElement | undefined) {
		if (!handle || this.#resizes === 0) return {};
		const measured = this.#measure(handle);
		if (!measured) return {};
		const { panels, sizes, handle: index, group } = measured;
		const percent = (all: readonly MeasuredPanel[]) =>
			Math.round((all[index - 1]!.size / group) * 100);
		return {
			'aria-controls': panels[index - 1]!.id,
			'aria-valuenow': percent(sizes),
			'aria-valuemin': percent(moveHandle(sizes, index, -group, 'nearest')),
			'aria-valuemax': percent(moveHandle(sizes, index, group, 'nearest'))
		};
	}

	readonly handle: Attachment<HTMLElement> = (handle) => {
		let drag: { pointer: number; from: number; start: Measured } | undefined;
		let allowSelection: (() => void) | undefined;
		const position = (event: PointerEvent) =>
			this.orientation === 'horizontal' ? event.clientX : event.clientY;

		const removers = [
			on(handle, 'pointerdown', (event) => {
				if (event.button !== 0 || !event.isPrimary) return;
				const start = this.#measure(handle);
				if (!start) return;
				// Keeps the moves coming here, even over an iframe.
				handle.setPointerCapture(event.pointerId);
				drag = { pointer: event.pointerId, from: position(event), start };
				// WebKit starts a selection from the handle even with `user-select: none`.
				allowSelection = on(document, 'selectstart', (event) => event.preventDefault());
			}),
			on(handle, 'pointermove', (event) => {
				if (event.pointerId !== drag?.pointer) return;
				// Always from the start, so panels that were pushed come back with the handle.
				const by = (position(event) - drag.from) * (this.#direction(handle) === 'rtl' ? -1 : 1);
				this.#apply(drag.start, moveHandle(drag.start.sizes, drag.start.handle, by, 'nearest'));
			}),
			// Runs after a release and after the browser takes the pointer away.
			on(handle, 'lostpointercapture', () => {
				if (drag) this.#commit(drag.start);
				drag = undefined;
				allowSelection?.();
			}),
			on(handle, 'dblclick', () => {
				const start = this.#measure(handle);
				if (!start) return;
				const room = start.sizes.reduce((sum, { size }) => sum + size, 0);
				const target = layoutOf(start.panels.map((panel) => panel.defaultSize), room);
				const by = target
					.slice(0, start.handle)
					.reduce((sum, size, index) => sum + size - start.sizes[index]!.size, 0);
				this.#apply(start, moveHandle(start.sizes, start.handle, by, 'nearest'));
				this.#commit(start);
			}),
			on(handle, 'keydown', (event) => {
				if (drag || event.defaultPrevented) return;
				if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
				const move = moveForKey(this.orientation, this.#direction(handle), event.key);
				const start = move && this.#measure(handle);
				if (!start) return;
				const { sizes, handle: index, group } = start;
				const step = toPixels(this.#options().step, group);
				const size = sizes[index - 1]!.size;
				const smallest = () => moveHandle(sizes, index, -group, 'nearest')[index - 1]!.size;
				const largest = () => moveHandle(sizes, index, group, 'nearest')[index - 1]!.size;
				const moves = {
					shrink: () => moveHandle(sizes, index, -step, 'next'),
					grow: () => moveHandle(sizes, index, step, 'next'),
					smallest: () => moveHandle(sizes, index, smallest() - size, 'nearest'),
					largest: () => moveHandle(sizes, index, largest() - size, 'nearest'),
					toggle: () => toggle(start)
				};
				event.preventDefault();
				this.#apply(start, moves[move]());
				this.#commit(start);
			})
		];
		return () => {
			removers.forEach((remove) => remove());
			allowSelection?.();
		};
	};

	#direction(handle: HTMLElement) {
		return this.orientation === 'horizontal' && getComputedStyle(handle).direction === 'rtl'
			? 'rtl'
			: 'ltr';
	}

	#measure(handle: HTMLElement): Measured | undefined {
		const parent = handle.parentElement;
		if (!parent) return;
		const horizontal = this.orientation === 'horizontal';
		const style = getComputedStyle(parent);
		const group = horizontal
			? parent.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight)
			: parent.clientHeight - parseFloat(style.paddingTop) - parseFloat(style.paddingBottom);
		const elements = [...parent.children].filter((child) => this.#panels.has(child));
		const index = elements.filter(
			(element) => element.compareDocumentPosition(handle) & Node.DOCUMENT_POSITION_FOLLOWING
		).length;
		// Hidden, or without a panel on both sides.
		if (!(group > 0) || index === 0 || index === elements.length) return;

		const panels = elements.map((element) => this.#panels.get(element)!);
		return {
			panels,
			handle: index,
			group,
			layouts: panels.map((panel) => panel.layout),
			sizes: panels.map(({ minSize, maxSize, belowMin, layout }, at) => {
				const computed = getComputedStyle(elements[at]!);
				const min = toPixels(minSize, group);
				return {
					size: parseFloat(horizontal ? computed.width : computed.height),
					min,
					max: maxSize === undefined ? Infinity : toPixels(maxSize, group),
					collapseTo:
						belowMin === 'stop' ? undefined : Math.min(toPixels(belowMin.collapseTo, group), min),
					collapsed: layout.collapsed
				};
			})
		};
	}

	#apply(start: Measured, next: readonly MeasuredPanel[]) {
		const isShare = (index: number) => start.layouts[index]!.size.endsWith('%');
		// A collapsed panel keeps its share, so that opening it brings the old layout back.
		let shares = 0;
		let pixels = 0;
		for (const [index, { size, collapsed }] of next.entries()) {
			if (!isShare(index)) continue;
			shares += parseFloat(start.layouts[index]!.size) * (collapsed ? 0 : 1);
			pixels += collapsed ? 0 : size;
		}
		for (const [index, panel] of start.panels.entries()) {
			const { size, collapsed } = next[index]!;
			const before = panel.layout;
			panel.layout = {
				collapsed,
				size: collapsed
					? start.layouts[index]!.size
					: isShare(index)
						? `${round((size / (pixels || 1)) * shares, 4)}%`
						: `${round(size, 1)}px`
			};
			if (moved(before, panel.layout)) panel.onsizechange?.(panel.layout);
		}
	}

	#commit(start: Measured) {
		for (const [index, panel] of start.panels.entries()) {
			if (moved(start.layouts[index]!, panel.layout)) panel.onsizecommit?.(panel.layout);
		}
	}
}

function toggle({ sizes, handle, layouts }: Measured): MeasuredPanel[] {
	const index = [handle - 1, handle].find((at) => sizes[at]!.collapseTo !== undefined);
	if (index === undefined) return [...sizes];
	const { size, collapsed, collapseTo } = sizes[index]!;
	const side = index < handle ? 1 : -1;
	if (!collapsed) {
		const next = moveHandle(sizes, handle, (collapseTo! - size) * side, 'nearest');
		return next[index]!.collapsed ? next : [...sizes];
	}
	const room = sizes.reduce((sum, panel) => sum + panel.size, 0);
	const open = layoutOf(
		layouts.map((layout, at): PanelSize =>
			at !== index && layout.collapsed ? `${sizes[at]!.size}px` : layout.size
		),
		room
	)[index]!;
	return moveHandle(sizes, handle, (open - size) * side, 'next');
}

const round = (value: number, digits: number) => Number(value.toFixed(digits));

/** Measuring is only exact to a fraction of a pixel, so a tiny difference is not a change. */
const moved = (from: PanelLayout, to: PanelLayout) =>
	from.collapsed !== to.collapsed || Math.abs(parseFloat(from.size) - parseFloat(to.size)) > 0.05;

export function createGroup(options: () => GroupOptions): ResizableGroup {
	return setContext(key, new ResizableGroup(options));
}

export function getGroup(): ResizableGroup {
	const group = getContext<ResizableGroup | undefined>(key);
	if (!group) throw new Error('A resizable Panel or Handle must be inside a Group.');
	return group;
}
