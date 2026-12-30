<script lang="ts">
	import Surface from './Surface.svelte';
	import type { BubbleLinkProps } from './types.js';

	let { children, ...rest }: BubbleLinkProps = $props();
</script>

<Surface tag="a" attributes={rest} {children} />
