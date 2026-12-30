<script lang="ts">
	import { addonPress } from '@jannabiforever/headless-ui/input-group';
	import type { InputGroupAddonProps } from './types.js';

	let {
		children,
		align = 'inline-start',
		press = 'focus-control',
		class: className,
		...rest
	}: InputGroupAddonProps = $props();
</script>

<div
	{...rest}
	class={['addon', className]}
	data-align={align}
	data-press={press}
	{@attach addonPress(() => press)}
>
	{@render children()}
</div>

<style>
	.addon {
		display: flex;
		flex-shrink: 0;
		align-items: center;
		gap: calc(var(--ui-space) * 2);
		box-sizing: border-box;
		color: var(--ui-muted-foreground);
		font-weight: 500;
	}
	.addon[data-press='focus-control'] {
		cursor: text;
	}
	.addon[data-align='inline-start'] {
		order: -1;
		padding-inline-start: calc(var(--ui-space) * 3);
	}
	.addon[data-align='inline-end'] {
		order: 1;
		padding-inline-end: calc(var(--ui-space) * 3);
	}
	/* The same space beside a button as above and below it. */
	.addon[data-align='inline-start']:has(> :global(button:first-child)) {
		padding-inline-start: var(--ui-space);
	}
	.addon[data-align='inline-end']:has(> :global(button:last-child)) {
		padding-inline-end: var(--ui-space);
	}
	.addon[data-align^='block'] {
		flex-basis: 100%;
		min-inline-size: 0;
		padding-inline: calc(var(--ui-space) * 3);
	}
	.addon[data-align='block-start'] {
		order: -2;
		padding-block-start: calc(var(--ui-space) * 2.5);
	}
	.addon[data-align='block-end'] {
		order: 2;
		padding-block-end: calc(var(--ui-space) * 2.5);
	}

	/* Corners that follow those of the group. */
	.addon > :global(button) {
		border-radius: calc(var(--ui-radius-md) - var(--ui-space));
		cursor: default;
	}
	.addon > :global(svg) {
		flex-shrink: 0;
		inline-size: 1rem;
		block-size: 1rem;
	}
</style>
