import type {
	TabsHandle,
	TabsListProps as HeadlessListProps,
	TabsPanelProps as HeadlessPanelProps
} from '@jannabiforever/headless-ui/tabs';
import type { HTMLAttributes } from 'svelte/elements';

/** `filled` is a tinted bar with a raised tab. `line` underlines the selected tab. */
export type TabsVariant = 'filled' | 'line';

export interface TabsProps<Value extends string> extends HTMLAttributes<HTMLDivElement> {
	/** What `useTabs` returned. */
	of: TabsHandle<Value>;
}

export interface TabsListProps<Value extends string> extends HeadlessListProps<Value> {
	variant?: TabsVariant | undefined;
}

export interface TabsContentProps<Value extends string> extends Omit<
	HeadlessPanelProps<Value>,
	'inactive'
> {
	/**
	 * What happens to the content while another tab is selected. `unmount`, the default, loses its
	 * state, such as typed text. `keep` hides it.
	 */
	inactive?: HeadlessPanelProps<Value>['inactive'] | undefined;
}
