<script lang="ts">
	import { getMenubarMenu } from '@jannabiforever/headless-ui/menubar';
	import type { MenubarTriggerProps } from './types.js';

	let { class: className, children, ...rest }: MenubarTriggerProps = $props();
	const menu = getMenubarMenu();
</script>

<button {...rest} {...menu.triggerProps} class={['trigger', className]}>
	{@render children()}
</button>

<style>
	.trigger {
		display: flex;
		align-items: center;
		height: 100%;
		padding: 0 calc(var(--ui-space) * 2);
		border: 0;
		border-radius: var(--ui-radius-sm);
		background: none;
		color: inherit;
		font: inherit;
		font-size: var(--ui-text-sm);
		font-weight: 500;
		white-space: nowrap;
		user-select: none;
		-webkit-user-select: none;
	}
	.trigger:hover:not([data-disabled]),
	.trigger[data-state='open'] {
		background: var(--ui-accent);
		color: var(--ui-accent-foreground);
	}
	.trigger:focus-visible {
		outline: 2px solid var(--ui-ring);
		/* Inside, or the edge of the bar would touch it. */
		outline-offset: -2px;
	}
	.trigger[data-disabled] {
		opacity: 0.5;
	}
	/* The background is gone in forced colours. */
	@media (forced-colors: active) {
		.trigger[data-state='open'] {
			outline: 2px solid Highlight;
			outline-offset: -2px;
		}
	}
</style>
