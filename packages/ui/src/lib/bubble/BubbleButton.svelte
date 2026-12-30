<script lang="ts">
	import Surface from './Surface.svelte';
	import type { BubbleButtonProps } from './types.js';

	let { type = 'button', children, ...rest }: BubbleButtonProps = $props();
</script>

<Surface tag="button" attributes={{ ...rest, type }} {children} />
