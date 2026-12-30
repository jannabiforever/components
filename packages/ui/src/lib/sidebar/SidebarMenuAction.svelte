<!-- A small button at the end of a row. Goes in a `MenuItem`, after its button or link. -->
<script lang="ts">
	import { Button } from '@jannabiforever/headless-ui/button';
	import styles from './sidebar.module.css';
	import type { SidebarMenuActionProps } from './types.js';

	let {
		label,
		appear = 'always',
		class: className,
		...rest
	}: SidebarMenuActionProps = $props();
</script>

<Button {...rest} aria-label={label} class={[styles.action, className]} data-appear={appear} />
