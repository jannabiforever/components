<script lang="ts">
	import IconFrame from './IconFrame.svelte';
	import { paths } from './paths.js';
	import type { IconProps } from './types.js';

	let { name, ...rest }: IconProps = $props();
</script>

<IconFrame {...rest}><path d={paths[name]} /></IconFrame>
