import type { SwitchProps } from '#lib/switch/index.js';

/** Every way to start a switch. */
export const starts = [undefined, false, true].flatMap((defaultChecked) =>
	[undefined, false, true].map((checked) => ({ checked, defaultChecked }))
) satisfies Pick<SwitchProps, 'checked' | 'defaultChecked'>[];
