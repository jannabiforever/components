<script lang="ts">
	import { getMenu } from '@jannabiforever/headless-ui/menu';
	import { MenuSurface, type MenuContentProps } from '../menu/index.js';

	let { children, ...rest }: MenuContentProps = $props();
	const { root } = getMenu();
</script>

<MenuSurface {...rest} level={root}>{@render children()}</MenuSurface>
