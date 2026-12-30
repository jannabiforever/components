<script lang="ts" generics="Value extends string">
	import type { NavigationMenuRootProps } from './types.js';

	let { of, label, children, ...rest }: NavigationMenuRootProps<Value> = $props();
</script>

<nav {...rest} aria-label={label}>
	<ul {@attach of.bar}>{@render children()}</ul>
</nav>
