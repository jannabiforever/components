<script lang="ts">
	import { Description } from '@jannabiforever/headless-ui/popover';
	import type { ComponentProps } from 'svelte';
	import styles from './popover.module.css';

	let { class: className, ...rest }: ComponentProps<typeof Description> = $props();
</script>

<Description {...rest} class={[styles.description, className]} />
