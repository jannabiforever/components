<script lang="ts">
	import type { CardActionProps } from './types.js';

	let { children, class: className, ...rest }: CardActionProps = $props();
</script>

<div {...rest} class={['action', className]} data-card-action>{@render children()}</div>

<style>
	.action {
		grid-column: 2;
		grid-row: 1 / span 2;
		margin-inline-start: calc(var(--ui-space) * 4);
	}
</style>
