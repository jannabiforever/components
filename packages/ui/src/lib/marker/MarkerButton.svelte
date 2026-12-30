<script lang="ts">
	import MarkerFrame from './MarkerFrame.svelte';
	import type { MarkerButtonProps } from './types.js';

	let { type = 'button', ...rest }: MarkerButtonProps = $props();
</script>

<MarkerFrame {...rest} {type} tag="button" />
