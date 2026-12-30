<script lang="ts">
	import * as Headless from '@jannabiforever/headless-ui/navigation-menu';
	import { Icon } from '../icon/index.js';
	import styles from './navigation-menu.module.css';

	let { class: className, children, ...rest }: Headless.NavigationMenuTriggerProps = $props();
</script>

<Headless.Trigger {...rest} class={[styles.trigger, className]}>
	{@render children?.()}
	<Icon name="chevron-down" />
</Headless.Trigger>
