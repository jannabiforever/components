<script lang="ts">
	import { IconFrame } from '#lib/icon/index.js';
	import { IconToggle, Toggle, type ToggleSize } from '#lib/toggle/index.js';

	const sizes: ToggleSize[] = ['sm', 'default', 'lg'];
	let bold = $state(true);
</script>

{#snippet boldIcon()}
	<IconFrame><path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z" /></IconFrame>
{/snippet}

<h1>Toggle</h1>

<h2>Default</h2>
<div>
	<IconToggle bind:on={bold} label="Bold">{@render boldIcon()}</IconToggle>
	<output aria-label="Bold value">{bold ? 'on' : 'off'}</output>
</div>

<h2>Outline</h2>
<div>
	<Toggle variant="outline">Off</Toggle>
	<Toggle variant="outline" on>On</Toggle>
</div>

<h2>With text</h2>
<div>
	<Toggle on>{@render boldIcon()} Bold text</Toggle>
</div>

<h2>Sizes</h2>
{#each sizes as size (size)}
	<div>
		<Toggle {size} variant="outline">{size}</Toggle>
		<IconToggle {size} variant="outline" label="Icon {size}">{@render boldIcon()}</IconToggle>
	</div>
{/each}

<h2>Disabled</h2>
<div>
	<Toggle disabled>Disabled off</Toggle>
	<Toggle disabled on>Disabled on</Toggle>
</div>

<h2>Your own class</h2>
<div><Toggle class="pill" variant="outline">Pill</Toggle></div>

<div dir="rtl" lang="ar">
	<Toggle variant="outline" on>{@render boldIcon()} عريض</Toggle>
</div>

<style>
	div {
		display: flex;
		align-items: center;
		gap: calc(var(--ui-space) * 2);
		margin-block: calc(var(--ui-space) * 2);
	}
	div :global(.pill) {
		border-radius: var(--ui-radius-full);
	}
</style>
