<script lang="ts">
	import { setPlace } from './place.js';
	import type { ItemGroupProps } from './types.js';

	let { children, class: className, ...rest }: ItemGroupProps = $props();

	setPlace('group');
</script>

<!-- Safari drops the list role when `list-style` is `none`, so it is stated. -->
<ul {...rest} role="list" class={['group', className]}>{@render children()}</ul>

<style>
	.group {
		display: flex;
		flex-direction: column;
		gap: calc(var(--ui-space) * 2.5);
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.group:has(> :global([data-item-separator])) {
		gap: 0;
	}
</style>
