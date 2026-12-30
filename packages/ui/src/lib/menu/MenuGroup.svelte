<script lang="ts">
	import { createMenuGroup } from '@jannabiforever/headless-ui/menu';
	import type { MenuGroupProps } from './types.js';

	let { children, ...rest }: MenuGroupProps = $props();
	const group = createMenuGroup();
</script>

<div {...group.props} {...rest}>{@render children()}</div>
