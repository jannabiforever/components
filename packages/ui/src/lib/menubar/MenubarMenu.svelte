<script lang="ts">
	import { createMenubarMenu, type MenuStart } from '@jannabiforever/headless-ui/menubar';
	import type { MenubarMenuProps } from './types.js';

	let { disabled, onopenchange, children }: MenubarMenuProps = $props();
	const id = $props.id();
	const menu = createMenubarMenu(() => ({
		id,
		disabled,
		onopen: () => onopenchange?.(true),
		onclose: () => onopenchange?.(false)
	}));

	/** Opens this menu, and closes another one of the bar. */
	export const open = (start?: MenuStart) => menu.show(start);
	export const close = () => menu.close();
</script>

{@render children()}
