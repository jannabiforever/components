<script lang="ts" generics="Value extends string">
	import * as Headless from '@jannabiforever/headless-ui/tabs';
	import type { TabsContentProps } from './types.js';

	let { inactive = 'unmount', class: className, ...rest }: TabsContentProps<Value> = $props();
</script>

<Headless.Panel {...rest} {inactive} class={['ui-tabs-content', className]} />

<style>
	/* Global because the element is rendered by the headless part. */
	:global(.ui-tabs-content) {
		flex: 1;
		min-width: 0;
		border-radius: var(--ui-radius-sm);
		font-size: var(--ui-text-sm);
	}
	:global(.ui-tabs-content:focus-visible) {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}
</style>
