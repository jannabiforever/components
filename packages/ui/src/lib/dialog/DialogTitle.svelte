<script lang="ts">
	import { Title } from '@jannabiforever/headless-ui/dialog';
	import type { ComponentProps } from 'svelte';
	import styles from './dialog.module.css';

	let { class: className, ...rest }: ComponentProps<typeof Title> = $props();
</script>

<Title {...rest} class={[styles.title, className]} />
