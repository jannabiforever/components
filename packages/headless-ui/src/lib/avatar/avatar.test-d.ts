// Type tests. `pnpm run check` fails if a wrong use stops being an error.
import { createAvatar, namedImage, type ImageLoad } from './index.js';

export const named = createAvatar(() => ({ src: null, alt: 'Jungin' }));

// @ts-expect-error an avatar must say who it shows, or '' if the name is next to it
export const unnamed = createAvatar(() => ({ src: '/a.png' }));

// @ts-expect-error there may be no image
void named.image.src;

// @ts-expect-error the state only changes when the browser reports something
named.load = 'loaded';

// @ts-expect-error a decorative image has no role
void namedImage('').role;

// @ts-expect-error not a state
export const unknown: ImageLoad = 'error';
