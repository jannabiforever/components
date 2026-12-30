<script lang="ts" generics="Value extends string">
	import * as Headless from '@jannabiforever/headless-ui/tabs';
	import type { TabsListProps } from './types.js';

	let { variant = 'filled', class: className, ...rest }: TabsListProps<Value> = $props();
</script>

<Headless.List {...rest} class={['ui-tabs-list', className]} data-variant={variant} />

<style>
	/* Global because the element is rendered by the headless part. */
	:global(.ui-tabs-list) {
		display: inline-flex;
		align-self: start;
		max-width: 100%;
		box-sizing: border-box;
		border-radius: var(--ui-radius-lg);
		color: var(--ui-muted-foreground);
	}
	:global(.ui-tabs-list[aria-orientation='horizontal']) {
		min-height: var(--ui-control-md);
		overflow-x: auto;
		scrollbar-width: none;
	}
	:global(.ui-tabs-list[aria-orientation='vertical']) {
		flex-direction: column;
	}
	:global(.ui-tabs-list[data-variant='filled']) {
		padding: 3px;
		background: var(--ui-muted);
	}
	:global(.ui-tabs-list[data-variant='line']) {
		gap: var(--ui-space);
		border-radius: 0;
	}
</style>
