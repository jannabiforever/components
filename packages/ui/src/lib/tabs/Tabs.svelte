<script lang="ts" generics="Value extends string">
	import type { TabsProps } from './types.js';

	let { of, children, class: className, ...rest }: TabsProps<Value> = $props();
</script>

<div {...rest} class={['tabs', className]} data-orientation={of.rules.orientation}>
	{@render children?.()}
</div>

<style>
	.tabs {
		display: flex;
		flex-direction: column;
		gap: calc(var(--ui-space) * 2);
	}
	.tabs[data-orientation='vertical'] {
		flex-direction: row;
		gap: calc(var(--ui-space) * 4);
	}
</style>
