<script lang="ts">
	import type { EmptyProps } from './types.js';

	let { variant = 'default', class: className, children, ...rest }: EmptyProps = $props();
</script>

<div {...rest} data-variant={variant} class={['empty', className]}>{@render children()}</div>

<style>
	.empty {
		--_icon-background: var(--ui-muted);
		display: flex;
		flex: 1;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: calc(var(--ui-space) * 6);
		box-sizing: border-box;
		min-inline-size: 0;
		/* The percentage follows the width of the container, not of the screen. */
		padding: clamp(calc(var(--ui-space) * 6), 8%, calc(var(--ui-space) * 12));
		border-radius: var(--ui-radius-lg);
		text-align: center;
		text-wrap: balance;
		overflow-wrap: anywhere;
	}

	.empty[data-variant='outline'] {
		border: 1px dashed var(--ui-border);
	}

	.empty[data-variant='muted'] {
		--_icon-background: var(--ui-background);
		background: var(--ui-muted);
	}
</style>
