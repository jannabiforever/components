<script lang="ts">
	import * as Headless from '@jannabiforever/headless-ui/hover-card';
	import type { ComponentProps } from 'svelte';
	import styles from './hover-card.module.css';

	let { class: className, gap = 4, ...rest }: ComponentProps<typeof Headless.Content> = $props();
</script>

<Headless.Content {...rest} {gap} class={[styles.card, className]} />
