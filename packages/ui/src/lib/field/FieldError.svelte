<script lang="ts">
	import { fieldError } from '@jannabiforever/headless-ui/field';
	import type { FieldErrorProps } from './types.js';

	let { live = 'polite', class: className, ...rest }: FieldErrorProps = $props();
	const error = fieldError(() => rest);
</script>

<!-- Stays on the page while empty, or a screen reader would miss the first message. -->
<div
	{...rest}
	{...error.props}
	class={['field-error', className]}
	aria-live={live}
	data-empty={error.messages.length === 0 || undefined}
>
	{#if error.messages.length > 1}
		<ul>
			{#each error.messages as message (message)}<li>{message}</li>{/each}
		</ul>
	{:else}{error.messages[0]}{/if}
</div>

<style>
	.field-error {
		color: var(--ui-destructive);
		font-size: var(--ui-text-sm);
		line-height: 1.5;
	}
	/* Out of the flow, so it takes no gap. `display: none` would hide it from screen readers. */
	.field-error[data-empty] {
		position: absolute;
	}
	ul {
		display: grid;
		gap: var(--ui-space);
		margin: 0;
		padding-inline-start: calc(var(--ui-space) * 4);
	}
</style>
