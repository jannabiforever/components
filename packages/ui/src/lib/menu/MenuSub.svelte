<script lang="ts">
	import { createSubmenu } from '@jannabiforever/headless-ui/menu';
	import type { MenuSubProps } from './types.js';

	let { children }: MenuSubProps = $props();
	createSubmenu();
</script>

{@render children()}
