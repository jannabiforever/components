<!-- The box of a menu or submenu. -->
<script lang="ts">
	import type { MenuLevel } from '@jannabiforever/headless-ui/menu';
	import type { MenuContentProps } from './types.js';

	let {
		level,
		side = 'bottom',
		align = 'start',
		gap = 4,
		class: className,
		children,
		...rest
	}: MenuContentProps & { level: MenuLevel } = $props();
</script>

{#if level.open}
	<div {...rest} {...level.props({ side, align }, gap)} class={['menu', className]}>
		{@render children()}
	</div>
{/if}

<style>
	.menu {
		box-sizing: border-box;
		min-width: 8rem;
		max-width: 100vw;
		max-height: 100dvh;
		padding: var(--ui-space);
		overflow: hidden auto;
		overscroll-behavior: contain;
		border: 1px solid var(--ui-border);
		border-radius: var(--ui-radius-md);
		background: var(--ui-popover);
		box-shadow: var(--ui-shadow-md);
		color: var(--ui-popover-foreground);
		font-size: var(--ui-text-sm);
		text-align: start;
		outline: none;
		transition:
			opacity var(--ui-duration-fast) var(--ui-ease),
			scale var(--ui-duration-fast) var(--ui-ease);
	}
	@starting-style {
		.menu {
			opacity: 0;
			scale: 0.97;
		}
	}
</style>
