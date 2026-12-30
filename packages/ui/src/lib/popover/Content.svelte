<script lang="ts">
	import * as Headless from '@jannabiforever/headless-ui/popover';
	import type { ComponentProps } from 'svelte';
	import styles from './popover.module.css';

	let { class: className, gap = 4, ...rest }: ComponentProps<typeof Headless.Content> = $props();
</script>

<Headless.Content {...rest} {gap} class={[styles.popover, className]} />
