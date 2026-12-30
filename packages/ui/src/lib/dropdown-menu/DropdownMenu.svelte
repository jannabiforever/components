<script lang="ts">
	import { createMenu, type OpenOptions } from '@jannabiforever/headless-ui/menu';
	import { menuChoices } from '../menu/index.js';
	import type { DropdownMenuProps } from './types.js';

	let { choices = menuChoices, onopenchange, children }: DropdownMenuProps = $props();
	const id = $props.id();
	const menu = createMenu(() => ({
		id,
		choices,
		onopen: () => onopenchange?.(true),
		onclose: () => onopenchange?.(false)
	}));

	export const open = (options?: Pick<OpenOptions, 'highlight'>) => menu.show(options);
	export const close = () => menu.close();
</script>

{@render children()}
