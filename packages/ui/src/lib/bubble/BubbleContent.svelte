<script lang="ts">
	import Surface from './Surface.svelte';
	import type { BubbleContentProps } from './types.js';

	let { children, ...rest }: BubbleContentProps = $props();
</script>

<Surface tag="div" attributes={rest} {children} />
