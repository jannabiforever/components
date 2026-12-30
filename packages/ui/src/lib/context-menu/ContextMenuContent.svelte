<script lang="ts">
	import { getMenu } from '@jannabiforever/headless-ui/menu';
	import { MenuSurface } from '../menu/index.js';
	import type { ContextMenuContentProps } from './types.js';

	let { label, children, ...rest }: ContextMenuContentProps = $props();
	const { root } = getMenu();
</script>

<MenuSurface {...rest} aria-label={label} level={root}>{@render children()}</MenuSurface>
