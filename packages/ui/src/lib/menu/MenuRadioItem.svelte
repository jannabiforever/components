<!-- One option of a `MenuRadioGroup`. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { createRadioItem, type AfterSelect } from '@jannabiforever/headless-ui/menu';
	import MenuRow from './MenuRow.svelte';

	let {
		checked,
		onchoose,
		disabled,
		then,
		children
	}: {
		checked: boolean;
		onchoose: () => void;
		disabled: boolean | undefined;
		then: AfterSelect | undefined;
		children: Snippet;
	} = $props();
	const item = createRadioItem(() => ({ checked, onchoose, disabled, then }));
</script>

<MenuRow attributes={item.props} inset>
	{#snippet mark()}
		<span class="slot">{#if checked}<span class="dot"></span>{/if}</span>
	{/snippet}
	{@render children()}
</MenuRow>

<style>
	.slot {
		display: grid;
		place-items: center;
		width: 1em;
		height: 1em;
	}
	.dot {
		width: 0.5em;
		height: 0.5em;
		border-radius: var(--ui-radius-full);
		background: currentColor;
	}
</style>
