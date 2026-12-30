<script lang="ts">
	import { createGroup } from './group.svelte.js';
	import type { ResizableGroupProps } from './types.js';

	let { orientation, step, style, children, ...rest }: ResizableGroupProps = $props();

	createGroup(() => ({ orientation, step }));
	const direction = $derived(orientation === 'horizontal' ? 'row' : 'column');
</script>

<div
	{...rest}
	data-orientation={orientation}
	style="{style ? `${style};` : ''} display: flex; flex-direction: {direction}"
>
	{@render children()}
</div>
