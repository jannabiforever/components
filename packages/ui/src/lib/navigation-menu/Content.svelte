<script lang="ts">
	import * as Headless from '@jannabiforever/headless-ui/navigation-menu';
	import styles from './navigation-menu.module.css';

	let {
		class: className,
		align = 'start',
		gap = 6,
		...rest
	}: Headless.NavigationMenuContentProps = $props();
</script>

<Headless.Content {...rest} {align} {gap} class={[styles.content, className]} />
