<script lang="ts">
	import MarkerFrame from './MarkerFrame.svelte';
	import type { MarkerProps } from './types.js';

	let props: MarkerProps = $props();
</script>

<MarkerFrame {...props} tag="div" />
