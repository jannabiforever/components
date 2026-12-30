<script lang="ts">
	import { getMenu } from '@jannabiforever/headless-ui/menu';
	import { MenuSurface } from '../menu/index.js';
	import type { ContextMenuContentProps } from './types.js';

	let { children, ...rest }: ContextMenuContentProps = $props();
	const { root } = getMenu();
</script>

<MenuSurface {...rest} level={root}>{@render children()}</MenuSurface>
