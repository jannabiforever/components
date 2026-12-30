<script lang="ts" generics="Value extends string">
	import type { TabsListProps } from './types.js';

	let { of, children, ...rest }: TabsListProps<Value> = $props();
</script>

<div {...rest} role="tablist" aria-orientation={of.rules.orientation}>
	{@render children?.()}
</div>
