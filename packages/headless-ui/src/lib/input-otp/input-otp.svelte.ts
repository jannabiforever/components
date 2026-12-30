import { tick, untrack } from 'svelte';
import {
	accepts,
	activate,
	clean,
	codeLength,
	enter,
	inputmode,
	move,
	pattern,
	settle,
	write,
	type AllowedCharacters,
	type Code,
	type SlotGroups
} from './rules.js';

export interface InputOtpOptions {
	groups: SlotGroups;
	allow: AllowedCharacters;
	value: string;
	/** Called with the new value after each edit and after a form reset. */
	onvalue: (value: string) => void;
	/** Called when the user's edit fills the last empty slot, or changes a code that was full. */
	oncomplete?: ((code: string) => void) | undefined;
}

export interface InputOtpSlot {
	readonly index: number;
	/** `undefined` while the slot is empty. */
	readonly char: string | undefined;
	/**
	 * The next key goes here. Several slots can be active at once. Only show it while the input has
	 * `:focus`: browsers send no event when a focused input loses it by being disabled.
	 */
	readonly active: boolean;
	/** Put this on the slot with `{@attach slot.attach}`, so that a click can find it. */
	readonly attach: (node: HTMLElement) => () => void;
}

// A type alias, not an interface, so it can be spread where `data-*` is typed.
export type InputOtpInputProps = {
	type: 'text';
	dir: 'ltr';
	defaultValue: string;
	pattern: string;
	inputmode: 'numeric' | 'text';
	autocapitalize: 'none';
	autocorrect: 'off';
	spellcheck: false;
};

export interface InputOtp {
	/** The slots, split as `groups` says. */
	readonly groups: readonly (readonly InputOtpSlot[])[];
	/** Spread these on the one `<input>`. It holds the code; the slots only show it. */
	readonly input: InputOtpInputProps;
	/** Put this on the same `<input>` with `{@attach otp.attach}`. */
	readonly attach: (node: HTMLInputElement) => () => void;
}

const read = (node: HTMLInputElement): Code => ({
	text: node.value,
	start: node.selectionStart ?? 0,
	end: node.selectionEnd ?? 0,
	backward: node.selectionDirection === 'backward'
});

/**
 * A one-time code: one real `<input>` with a slot drawn for each character. The browser keeps doing
 * what it is good at, such as filling in the code from a text message.
 */
export function createInputOtp(options: () => InputOtpOptions): InputOtp {
	const length = $derived(codeLength(options().groups));
	const text = $derived(clean(options().value, options().allow).slice(0, length));
	// Going back to it is what a form reset does.
	const initial = untrack(() => text);

	let selection = $state.raw({ start: 0, end: 0 });

	const nodes: (HTMLElement | undefined)[] = [];
	const slots: InputOtpSlot[] = [];
	// The same object for the same slot, or Svelte would attach it again on every key.
	const slotAt = (index: number) =>
		(slots[index] ??= {
			index,
			get char() {
				return text[index];
			},
			get active() {
				const { start, end } = selection;
				return index === start || (index > start && index < end);
			},
			attach(node) {
				nodes[index] = node;
				return () => {
					nodes[index] = undefined;
				};
			}
		});

	const groups = $derived.by(() => {
		let index = 0;
		return options().groups.map((count) => Array.from({ length: count }, () => slotAt(index++)));
	});

	function nearestSlot(x: number) {
		let nearest = 0;
		let distance = Infinity;
		for (const [index, node] of nodes.entries()) {
			if (!node) continue;
			const { left, right } = node.getBoundingClientRect();
			const away = Math.max(left - x, x - right, 0);
			if (away < distance) [nearest, distance] = [index, away];
		}
		return nearest;
	}

	function listen(node: HTMLInputElement) {
		const controller = new AbortController();
		const { signal } = controller;
		const { ownerDocument: document } = node;
		const allow = () => options().allow;
		const cleaned = () => clean(node.value, allow()).slice(0, length);

		/** What was there before an input method, such as a Korean keyboard, started composing. */
		let before: Code | undefined;
		/** The last key was Delete, not Backspace. */
		let deleting = false;

		function show(code: Code) {
			if (node.value !== code.text) node.value = code.text;
			selection = { start: code.start, end: code.end };
			// Safari moves focus to an input when its selection is set.
			if (!node.matches(':focus')) return;
			const now = read(node);
			// Setting it again would fire `selectionchange` for ever.
			if (now.start !== code.start || now.end !== code.end || now.backward !== code.backward)
				node.setSelectionRange(code.start, code.end, code.backward ? 'backward' : 'forward');
		}

		function commit(next: string) {
			if (next === text) return;
			options().onvalue(next);
			if (next.length === length) options().oncomplete?.(next);
			// The owner may have refused the value.
			void tick().then(sync);
		}

		function sync() {
			if (signal.aborted || cleaned() === text) return;
			node.value = text;
			show(settle(read(node), length));
		}

		function edited(inputType?: string) {
			const now = read(node);
			const next = cleaned();
			show(
				next === now.text
					? settle(now, length, inputType)
					: activate(next, next.length, length)
			);
			commit(next);
		}

		/** Makes an edit the browser would get wrong, and reports it like one of the browser's. */
		function insert(data: string, inputType: string) {
			const code = write(read(node), clean(data, allow()), length);
			const changed = code.text !== node.value;
			show(code);
			if (changed)
				node.dispatchEvent(new InputEvent('input', { bubbles: true, inputType, data }));
		}

		const on = <K extends keyof HTMLElementEventMap>(
			type: K,
			listener: (event: HTMLElementEventMap[K]) => void
		) => node.addEventListener(type, listener, { signal });

		on('beforeinput', (event) => {
			const { data, inputType } = event;
			if (event.isComposing || !data) return;
			if (inputType !== 'insertText' && inputType !== 'insertFromDrop') return;
			// One allowed character is left to the browser, which keeps its undo history.
			if (data.length === 1 && data === clean(data, allow())) return;
			event.preventDefault();
			insert(data, inputType);
		});

		on('paste', (event) => {
			event.preventDefault();
			if (node.readOnly || node.disabled) return;
			insert(event.clipboardData?.getData('text') ?? '', 'insertFromPaste');
		});

		on('input', (event) => {
			// Safari reports Delete on a selection as `deleteContentBackward`.
			if (!before) return edited(deleting ? undefined : (event as InputEvent).inputType);
			// Rewriting the input now would break the composition, so only show the result.
			if (!accepts(node.value, allow())) return;
			const { start, end } = read(node);
			selection = { start: Math.min(start, length - 1), end };
			commit(cleaned());
		});

		on('compositionstart', () => {
			before = read(node);
		});
		on('compositionend', (event) => {
			const start = before;
			before = undefined;
			if (!start || accepts(node.value, allow())) return edited();
			// Only what is allowed counts, so Hangul leaves the code as it was.
			const code = write(start, clean(event.data, allow()), length);
			show(code);
			commit(code.text);
		});

		on('keydown', (event) => {
			const { key } = event;
			deleting = key === 'Delete';
			if (key !== 'ArrowLeft' && key !== 'ArrowRight') return;
			if (event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
			event.preventDefault();
			show(move(read(node), key, event.shiftKey, length));
		});

		on('focus', () => show(enter(node.value, length)));
		on('keyup', (event) => {
			// Safari selects everything after the focus event when Tab got here.
			if (event.key === 'Tab') show(enter(node.value, length));
		});

		// The text in the input does not line up with the slots, so the browser's caret would be wrong.
		const pick = (event: MouseEvent) =>
			show(activate(node.value, nearestSlot(event.clientX), length));
		let touched = false;
		on('pointerdown', (event) => {
			touched = event.pointerType !== 'mouse';
		});
		on('mousedown', (event) => {
			// A tap is left to the browser, which opens the keyboard and the paste menu.
			if (touched || event.button !== 0 || event.ctrlKey) return;
			event.preventDefault();
			node.focus();
			pick(event);
		});
		on('click', (event) => {
			if (touched) pick(event);
			// The next click may come from the label.
			touched = false;
		});

		document.addEventListener(
			'selectionchange',
			() => {
				if (!before && node.matches(':focus')) show(settle(read(node), length));
			},
			{ signal }
		);

		document.addEventListener(
			'reset',
			(event) => {
				// The browser puts the initial value back in the input after this event. Later listeners
				// can still cancel it, and a microtask would run before them when the user starts it.
				setTimeout(() => {
					if (!signal.aborted && event.target === node.form && !event.defaultPrevented)
						options().onvalue(initial);
				});
			},
			{ signal }
		);

		// Typed, or restored by the browser, before this script ran.
		if (node.value !== node.defaultValue) {
			node.value = cleaned();
			if (node.value !== text) options().onvalue(node.value);
		} else sync();
		if (node.matches(':focus')) show(settle(read(node), length));

		return { sync, stop: () => controller.abort() };
	}

	return {
		get groups() {
			return groups;
		},
		get input(): InputOtpInputProps {
			const { allow } = options();
			return {
				type: 'text',
				// A code reads left to right in every language.
				dir: 'ltr',
				defaultValue: initial,
				// No maxlength: it would cut "123-456" short before the dash is dropped.
				pattern: pattern(allow, length),
				inputmode: inputmode(allow),
				autocapitalize: 'none',
				autocorrect: 'off',
				spellcheck: false
			};
		},
		attach(node) {
			const { sync, stop } = untrack(() => listen(node));
			$effect(() => {
				void text;
				untrack(sync);
			});
			return stop;
		}
	};
}
