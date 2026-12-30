/** What is known about an image: it has no `src`, is on its way, arrived, or never will. */
export type ImageLoad = 'empty' | 'loading' | 'loaded' | 'failed';

/** What the browser reports about an image. */
export type ImageSignal = 'load' | 'error';

/** The state of a new `src`, whatever the state before it. */
export function startImage(src: string | null | undefined): 'empty' | 'loading' {
	return src ? 'loading' : 'empty';
}

/**
 * Every transition while the `src` stays the same. `null` means the signal is ignored.
 *
 * `loaded` and `failed` can still change, because the browser loads again when `srcset` picks
 * another file.
 */
export const imageRules = {
	empty: { load: null, error: null },
	loading: { load: 'loaded', error: 'failed' },
	loaded: { load: null, error: 'failed' },
	failed: { load: 'loaded', error: null }
} as const satisfies Record<ImageLoad, Record<ImageSignal, ImageLoad | null>>;

export function nextImage(state: ImageLoad, signal: ImageSignal): ImageLoad {
	return imageRules[state][signal] ?? state;
}

/** Whether each state needs the fallback. While loading, the image paints over it. */
export const needsFallback = {
	empty: true,
	loading: true,
	loaded: false,
	failed: true
} as const satisfies Record<ImageLoad, boolean>;
