import type { Snippet } from 'svelte';
import type { SVGAttributes } from 'svelte/elements';
import type { paths } from './paths.js';

export type IconName = keyof typeof paths;

export interface IconFrameProps extends Omit<SVGAttributes<SVGSVGElement>, 'children'> {
	/** Read by assistive technology. Leave it out when nearby text already says the same. */
	label?: string | undefined;
	/** SVG shapes on a 24 by 24 grid. */
	children: Snippet;
}

export interface IconProps extends Omit<IconFrameProps, 'children'> {
	name: IconName;
}
