<!-- Names the `MenuGroup` or `MenuRadioGroup` around it. -->
<script lang="ts">
	import { getMenuGroup } from '@jannabiforever/headless-ui/menu';
	import type { MenuLabelProps } from './types.js';

	let { inset = false, class: className, children, ...rest }: MenuLabelProps = $props();
	const group = getMenuGroup();
</script>

<div
	{...rest}
	{...group.labelProps}
	data-inset={inset ? '' : undefined}
	class={['label', className]}
>
	{@render children()}
</div>

<style>
	.label {
		padding: calc(var(--ui-space) * 1.5) calc(var(--ui-space) * 2);
		font-weight: 500;
	}
	.label[data-inset] {
		padding-inline-start: calc(var(--ui-space) * 8);
	}
</style>
