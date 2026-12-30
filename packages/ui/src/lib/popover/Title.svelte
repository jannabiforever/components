<script lang="ts">
	import { Title } from '@jannabiforever/headless-ui/popover';
	import type { ComponentProps } from 'svelte';
	import styles from './popover.module.css';

	let { class: className, ...rest }: ComponentProps<typeof Title> = $props();
</script>

<Title {...rest} class={[styles.title, className]} />
