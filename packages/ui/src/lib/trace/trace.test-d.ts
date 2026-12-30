// Type tests. `pnpm check` fails if a wrong use below stops being an error.
import type { ComponentProps } from 'svelte';
import type { TraceCollapsible, TraceIcon, TraceLine } from './index.js';

type LineInput = ComponentProps<typeof TraceLine>;
type IconInput = ComponentProps<typeof TraceIcon>;
type CollapsibleInput = ComponentProps<typeof TraceCollapsible>;

declare const children: LineInput['children'];
declare const running: boolean;
declare const choice: boolean | undefined;

({ children, status: running ? 'running' : undefined }) satisfies LineInput;
({ line: children, children, open: choice ?? running }) satisfies CollapsibleInput;
({
	line: children,
	children,
	onopenchange(open, cause) {
		open satisfies boolean;
		cause satisfies 'user:press' | 'browser:reveal';
	}
}) satisfies CollapsibleInput;

// @ts-expect-error finished work has no status
({ children, status: 'done' }) satisfies LineInput;
// @ts-expect-error the link or button around the line gives the role
({ children, role: 'button' }) satisfies LineInput;
// @ts-expect-error a row that opens needs something to press
({ children }) satisfies CollapsibleInput;
// @ts-expect-error and something to show
({ line: children }) satisfies CollapsibleInput;
// @ts-expect-error an icon is hidden, so a name on it is never read
({ children, 'aria-label': 'Terminal' }) satisfies IconInput;
