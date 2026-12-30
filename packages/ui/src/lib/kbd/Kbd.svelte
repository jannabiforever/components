<script lang="ts">
	import type { KbdProps } from './types.js';

	let { children, class: className, ...rest }: KbdProps = $props();
</script>

<kbd {...rest} class={['kbd', className]}>{@render children()}</kbd>

<style>
	/* Tinted from the text colour around it, so a key fits a page, a filled button or a tooltip. */
	.kbd {
		box-sizing: border-box;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--ui-space);
		min-width: calc(var(--ui-space) * 5);
		height: calc(var(--ui-space) * 5);
		padding-inline: var(--ui-space);
		/* Forced-colors mode drops the background and paints this border instead. */
		border: 1px solid transparent;
		border-radius: var(--ui-radius-sm);
		background: color-mix(in oklab, currentColor 12%, transparent);
		font-family: inherit;
		font-size: var(--ui-text-xs);
		font-weight: 500;
		line-height: 1;
		white-space: nowrap;
		vertical-align: middle;
		user-select: none;
	}
</style>
