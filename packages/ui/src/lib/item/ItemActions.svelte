<script lang="ts">
	import { getPlace } from './place.js';
	import type { ItemActionsProps } from './types.js';

	let { children, class: className, ...rest }: ItemActionsProps = $props();

	if (getPlace() === 'link') {
		throw new Error(
			'ItemActions cannot be inside an ItemLink: a link cannot contain buttons or links. Use Item with a link in its title, or ItemMedia for a plain icon.'
		);
	}
</script>

<div {...rest} class={['actions', className]}>{@render children()}</div>

<style>
	.actions {
		display: flex;
		align-items: center;
		gap: calc(var(--ui-space) * 2);
	}
</style>
