<script lang="ts">
	import type { DialogProps } from './registry.js';
	let { close }: DialogProps = $props();
</script>
<button onclick={() => close()}>x</button>
