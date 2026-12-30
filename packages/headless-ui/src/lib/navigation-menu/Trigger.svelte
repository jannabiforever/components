<script lang="ts">
	import { getItem } from './navigation-menu.svelte.js';
	import type { NavigationMenuTriggerProps } from './types.js';

	let { children, ...rest }: NavigationMenuTriggerProps = $props();
	const item = getItem();
</script>

<!-- With `popovertarget` the browser opens the panel by itself until JavaScript has loaded. -->
<button
	{...rest}
	type="button"
	popovertarget={item.panelId}
	aria-controls={item.panelId}
	{@attach item.trigger}
>
	{@render children?.()}
</button>
