<!--
@component
The sidebar: beside the page on a wide screen, and a sheet over it on a narrow one.
-->
<script lang="ts">
	import { use } from '@jannabiforever/headless-ui/sidebar';
	import * as Sheet from '../sheet/index.js';
	import { setRoot } from './root.js';
	import styles from './sidebar.module.css';
	import type { SidebarRootProps } from './types.js';

	let {
		side = 'left',
		variant = 'sidebar',
		width = '16rem',
		sheetWidth = '18rem',
		railLabel,
		closeLabel,
		class: className,
		children: body
	}: SidebarRootProps = $props();
	const sidebar = use();

	setRoot({
		get side() {
			return side;
		},
		get icons() {
			return sidebar.collapse === 'icon' && sidebar.state.view === 'collapsed';
		}
	});
</script>

{#if sidebar.state.screen === 'wide'}
	<div
		class={styles.frame}
		data-side={side}
		data-variant={variant}
		data-view={sidebar.state.view}
		data-collapse={sidebar.collapse}
		style:--_width={width}
	>
		<div class={styles.clip}>
			<div {...sidebar.panel} class={[styles.panel, className]}>{@render body()}</div>
		</div>
		{#if railLabel !== undefined}
			<button {...sidebar.rail} class={styles.rail} aria-label={railLabel} title={railLabel}></button>
		{/if}
	</div>
{/if}

<Sheet.Content
	{...sidebar.overlay}
	{side}
	{closeLabel}
	class={styles.sheet}
	style="--_width: {sheetWidth}"
>
	{#snippet children()}
		<div class={[styles.content, className]}>{@render body()}</div>
	{/snippet}
</Sheet.Content>
