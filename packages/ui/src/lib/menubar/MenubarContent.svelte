<script lang="ts">
	import { getMenubarMenu } from '@jannabiforever/headless-ui/menubar';
	import { MenuSurface, type MenuContentProps } from '../menu/index.js';

	let { gap = 8, class: className, children, ...rest }: MenuContentProps = $props();
	const { menu } = getMenubarMenu();
</script>

<MenuSurface {...rest} {gap} class={['menubar-content', className]} level={menu.root}>
	{@render children()}
</MenuSurface>

<style>
	:global(.menubar-content) {
		min-width: 12rem;
	}
</style>
