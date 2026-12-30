import type { HTMLAttributes } from 'svelte/elements';

/** `value` and the component decide these. */
type SetByProps = 'children' | 'role' | 'aria-valuenow' | 'aria-valuemin' | 'aria-valuemax';

/** A bar says nothing about what is in progress, so it needs a name, from exactly one place. */
export type ProgressName =
	| { label: string; 'aria-labelledby'?: undefined }
	| {
			/** The id of the visible text that names the bar. */
			'aria-labelledby': string;
			label?: undefined;
	  };

interface ProgressOwnProps extends Omit<
	HTMLAttributes<HTMLDivElement>,
	SetByProps | keyof ProgressName | 'aria-label'
> {
	/**
	 * Percent done, from 0 to 100. A value outside that range counts as the nearest end, and `NaN` as 0.
	 * `null` means the amount is not known. It is never assumed: leaving `value` out is an error.
	 */
	value: number | null;
}

export type ProgressProps = ProgressOwnProps & ProgressName;
