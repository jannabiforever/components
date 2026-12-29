<script lang="ts">
	import type { DialogProps } from './registry.js';
	let { title, close }: { title: string } & DialogProps<boolean> = $props();
</script>
<button onclick={() => close(true)}>{title}</button>
