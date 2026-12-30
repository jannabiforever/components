<script lang="ts">
	import BadgeFrame from './BadgeFrame.svelte';
	import type { BadgeLinkProps } from './types.js';

	let props: BadgeLinkProps = $props();
</script>

<BadgeFrame {...props} tag="a" />
