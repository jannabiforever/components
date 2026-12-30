<!-- For an area that is not a `<div>`, such as a table row. -->
<script lang="ts">
	import { getContextMenu } from '@jannabiforever/headless-ui/context-menu';
	import type { ContextMenuCustomTriggerProps } from './types.js';

	let { children }: ContextMenuCustomTriggerProps = $props();
	const contextMenu = getContextMenu();
</script>

{@render children(contextMenu.areaProps)}
