// Type tests. `pnpm run check` fails if a wrong use below stops being an error.
import type { Copy, CopyFailure } from './index.js';
import type { CopyRules } from './rules.js';

declare const copy: Copy;

// @ts-expect-error only a failed copy has a cause
copy.state.cause;
if (copy.state.name === 'failed') copy.state.cause satisfies CopyFailure;

// @ts-expect-error the state changes by copying only
copy.state = { name: 'idle' };

// @ts-expect-error nothing is copied until the browser says so
'copied' satisfies CopyRules['idle']['app:copy'];
