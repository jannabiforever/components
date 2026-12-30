<script lang="ts">
	import { createMenubar } from '@jannabiforever/headless-ui/menubar';
	import { menubarChoices } from './choices.js';
	import type { MenubarProps } from './types.js';

	let { choices = menubarChoices, class: className, children, ...rest }: MenubarProps = $props();
	const bar = createMenubar(() => ({ choices }));
</script>

<div {...rest} {...bar.props} class={['menubar', className]}>{@render children()}</div>

<style>
	.menubar {
		box-sizing: border-box;
		display: flex;
		align-items: center;
		gap: var(--ui-space);
		height: var(--ui-control-md);
		padding: var(--ui-space);
		border: 1px solid var(--ui-border);
		border-radius: var(--ui-radius-md);
		background: var(--ui-background);
		box-shadow: var(--ui-shadow-xs);
		color: var(--ui-foreground);
	}
</style>
