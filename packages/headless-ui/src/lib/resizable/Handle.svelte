<script lang="ts">
	import { getGroup } from './group.svelte.js';
	import type { ResizableHandleProps } from './types.js';

	let { label, style, children, ...rest }: ResizableHandleProps = $props();

	const group = getGroup();
	let element = $state<HTMLElement>();
	const own =
		'flex: none; touch-action: none; user-select: none; -webkit-user-select: none; -webkit-touch-callout: none';
</script>

<!-- A separator that can be focused is a control: https://www.w3.org/TR/wai-aria-1.2/#separator -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
	{...rest}
	bind:this={element}
	role="separator"
	tabindex="0"
	aria-label={label}
	aria-orientation={group.orientation === 'horizontal' ? 'vertical' : 'horizontal'}
	{...group.values(element)}
	style="{style ? `${style};` : ''} {own}"
	{@attach group.handle}
>
	{@render children?.()}
</div>
