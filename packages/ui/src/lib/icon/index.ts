import { paths } from './paths.js';
import type { IconName } from './types.js';

export { default as Icon } from './Icon.svelte';
export { default as IconFrame } from './IconFrame.svelte';
export type { IconFrameProps, IconName, IconProps } from './types.js';

export const iconNames = Object.keys(paths) as IconName[];
