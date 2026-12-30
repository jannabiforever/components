<script lang="ts">
	import { getMenu } from '@jannabiforever/headless-ui/menu';
	import type { DropdownMenuTriggerProps } from './types.js';

	let { children, ...rest }: DropdownMenuTriggerProps = $props();
	const { trigger } = getMenu();
</script>

<button {...rest} {...trigger.props}>{@render children()}</button>
