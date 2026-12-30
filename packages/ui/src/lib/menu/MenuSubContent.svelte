<script lang="ts">
	import { enterSubmenu } from '@jannabiforever/headless-ui/menu';
	import MenuSurface from './MenuSurface.svelte';
	import type { MenuContentProps } from './types.js';

	let { side = 'right', align = 'start', gap = 0, children, ...rest }: MenuContentProps = $props();
	const level = enterSubmenu();
</script>

<MenuSurface {...rest} {level} {side} {align} {gap}>{@render children()}</MenuSurface>
