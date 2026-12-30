<script lang="ts">
	import MarkerFrame from './MarkerFrame.svelte';
	import type { MarkerLinkProps } from './types.js';

	let props: MarkerLinkProps = $props();
</script>

<MarkerFrame {...props} tag="a" />
