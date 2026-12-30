<script
	lang="ts"
	generics="Data, Result, const Points extends SnapPoints = readonly ['full']"
>
	import * as Headless from '@jannabiforever/headless-ui/drawer';
	import type { SnapPoints } from '@jannabiforever/headless-ui/drawer';
	import styles from './drawer.module.css';
	import type { DrawerContentProps } from './types.js';

	let {
		of,
		side = 'bottom',
		swipe = 'close',
		outsideClick = 'close',
		snap = $bindable(),
		handleLabel,
		children: body,
		class: className,
		...rest
	}: DrawerContentProps<Data, Result, Points> = $props();
</script>

<Headless.Content
	{...rest}
	{of}
	{side}
	{swipe}
	{outsideClick}
	bind:snap
	class={[styles.drawer, className]}
>
	{#snippet children(data, close)}
		{@render body(data, close)}
		<!-- Last, so that it does not take the first focus from the content. CSS shows it first. -->
		{#if handleLabel !== undefined}
			<Headless.Handle class={styles.handle} label={handleLabel} />
		{/if}
	{/snippet}
</Headless.Content>
