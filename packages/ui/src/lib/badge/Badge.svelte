<script lang="ts">
	import BadgeFrame from './BadgeFrame.svelte';
	import type { BadgeProps } from './types.js';

	let props: BadgeProps = $props();
</script>

<BadgeFrame {...props} tag="span" />
