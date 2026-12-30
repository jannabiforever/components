<script lang="ts" generics="Value extends string">
	import * as Headless from '@jannabiforever/headless-ui/navigation-menu';
	import styles from './navigation-menu.module.css';

	let { class: className, ...rest }: Headless.NavigationMenuRootProps<Value> = $props();
</script>

<Headless.Root {...rest} class={[styles.root, className]} />
