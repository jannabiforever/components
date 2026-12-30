<!-- For a trigger drawn by another component, such as `Button`. -->
<script lang="ts">
	import { getMenu } from '@jannabiforever/headless-ui/menu';
	import type { DropdownMenuCustomTriggerProps } from './types.js';

	let { children }: DropdownMenuCustomTriggerProps = $props();
	const { trigger } = getMenu();
</script>

{@render children(trigger.props)}
