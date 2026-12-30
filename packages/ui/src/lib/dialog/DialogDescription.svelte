<script lang="ts">
	import { Description } from '@jannabiforever/headless-ui/dialog';
	import type { ComponentProps } from 'svelte';
	import styles from './dialog.module.css';

	let { class: className, ...rest }: ComponentProps<typeof Description> = $props();
</script>

<Description {...rest} class={[styles.description, className]} />
