<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';
	import { inputControl } from '@jannabiforever/headless-ui/field';

	let { value = $bindable(), group = $bindable(), ...rest }: HTMLInputAttributes = $props();
	const control = inputControl(() => rest);
</script>

{#if rest.type === 'radio'}
	<input {...rest} {...control.props} type="radio" {value} bind:group />
{:else if rest.type === 'checkbox'}
	<input {...rest} {...control.props} type="checkbox" />
{:else}
	<input {...rest} {...control.props} class="text" bind:value />
{/if}

<style>
	.text {
		box-sizing: border-box;
		width: 100%;
		height: var(--ui-control-md);
		padding: 0 calc(var(--ui-space) * 3);
		border: 1px solid var(--ui-input);
		border-radius: var(--ui-radius-md);
		background: transparent;
		color: inherit;
		font: inherit;
	}
	.text[aria-invalid='true'] {
		border-color: var(--ui-destructive);
	}
</style>
