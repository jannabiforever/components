import { createAttachmentKey, type Attachment } from 'svelte/attachments';
import { on } from 'svelte/events';
import {
	needsFallback,
	nextImage,
	startImage,
	type ImageLoad,
	type ImageSignal
} from './image-load.js';

export type AvatarOptions = {
	/** Without one, the avatar is only its fallback. */
	readonly src?: string | null | undefined;
	/**
	 * Who the avatar shows. Pass `''` if the name is already written next to it, so that a screen
	 * reader does not read it twice.
	 */
	readonly alt: string;
};

/** Attributes that make an element one image with this name, or hide it if the name is `''`. */
export type NamedImage =
	| { readonly role: 'img'; readonly 'aria-label': string }
	| { readonly 'aria-hidden': true };

export function namedImage(name: string): NamedImage {
	return name === '' ? { 'aria-hidden': true } : { role: 'img', 'aria-label': name };
}

export type Avatar = {
	readonly load: ImageLoad;
	readonly needsFallback: boolean;
	/** For the element around the image and the fallback. The name stays the same whichever shows. */
	readonly rootProps: NamedImage;
	/**
	 * For the `<img>`, or `undefined` if there should not be one.
	 *
	 * Put the `<img>` in `{#key image.src}`. Otherwise the browser keeps showing the previous
	 * person's picture until the next one arrives.
	 */
	readonly image: AvatarImageProps | undefined;
};

export type AvatarImageProps = {
	readonly src: string;
	readonly alt: '';
	readonly [track: symbol]: Attachment<HTMLImageElement>;
};

/**
 * Tracks whether an avatar's picture arrived, so that a fallback can stand in for it.
 *
 * ```svelte
 * <span {...avatar.rootProps}>
 * 	{#if avatar.needsFallback}JY{/if}
 * 	{#if avatar.image}
 * 		{#key avatar.image.src}<img {...avatar.image} />{/key}
 * 	{/if}
 * </span>
 * ```
 */
export function createAvatar(options: () => AvatarOptions): Avatar {
	const src = $derived(options().src);
	// Starts over when `src` changes. It must read the derived above: `options()` can change without
	// a new `src`, and then the browser would not load again.
	let load: ImageLoad = $derived(startImage(src));

	function track(element: HTMLImageElement) {
		const attached = new AbortController();
		const send = (signal: ImageSignal) => {
			if (!attached.signal.aborted) load = nextImage(load, signal);
		};

		on(element, 'load', () => send('load'), { signal: attached.signal });
		on(element, 'error', () => send('error'), { signal: attached.signal });

		// A server-rendered image can finish before this runs, and its event is gone. `complete` does
		// not tell success from failure, and an SVG without a size can look like a failure.
		if (element.complete) {
			element.decode().then(
				() => send('load'),
				() => {
					// It also rejects if `src` changed meanwhile, but then an event will follow.
					if (element.complete && element.naturalWidth === 0) send('error');
				}
			);
		}
		return () => attached.abort();
	}

	const trackKey = createAttachmentKey();
	const rootProps = $derived(namedImage(options().alt));
	const image: AvatarImageProps | undefined = $derived(
		src ? { src, alt: '', [trackKey]: track } : undefined
	);

	return {
		get load() {
			return load;
		},
		get needsFallback() {
			return needsFallback[load];
		},
		get rootProps() {
			return rootProps;
		},
		get image() {
			return image;
		}
	};
}
