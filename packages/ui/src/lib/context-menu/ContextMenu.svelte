<script lang="ts">
	import { createContextMenu } from '@jannabiforever/headless-ui/context-menu';
	import { menuChoices } from '../menu/index.js';
	import type { ContextMenuProps } from './types.js';

	let { disabled, choices = menuChoices, onopenchange, children }: ContextMenuProps = $props();
	const id = $props.id();
	createContextMenu(() => ({
		id,
		disabled,
		choices,
		onopen: () => onopenchange?.(true),
		onclose: () => onopenchange?.(false)
	}));
</script>

{@render children()}

<style>
	/* Global, because the area can be drawn elsewhere. A long press opens the menu, not iOS's own. */
	:global([data-context-menu]) {
		-webkit-touch-callout: none;
	}
	@media (pointer: coarse) {
		:global([data-context-menu]) {
			-webkit-user-select: none;
			user-select: none;
		}
	}
</style>
