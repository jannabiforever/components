<script lang="ts" generics="Value extends string">
	import type { ToggleGroupRootProps } from './types.js';

	let { of, children, ...rest }: ToggleGroupRootProps<Value> = $props();
</script>

<!-- `aria-orientation` is not allowed on a group. -->
<div {...rest} role="group" data-orientation={of.options.orientation}>
	{@render children?.()}
</div>
