<script lang="ts" generics="Value extends string">
	import { NavigationMenuItem, setItem } from './navigation-menu.svelte.js';
	import type { NavigationMenuItemProps } from './types.js';

	const uid = $props.id();
	let { of, value, children, ...rest }: NavigationMenuItemProps<Value> = $props();

	// svelte-ignore state_referenced_locally
	const item = setItem(new NavigationMenuItem(of, uid));

	$effect(() => of.mount(value, item));
</script>

<li {...rest} {@attach item.entry}>{@render children()}</li>
