<!-- The area that has the menu. -->
<script lang="ts">
	import { getContextMenu } from '@jannabiforever/headless-ui/context-menu';
	import type { ContextMenuTriggerProps } from './types.js';

	let { children, ...rest }: ContextMenuTriggerProps = $props();
	const contextMenu = getContextMenu();
</script>

<div {...rest} {...contextMenu.areaProps}>{@render children()}</div>
