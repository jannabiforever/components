<script lang="ts" generics="Value extends string">
	import { createRadio } from '@jannabiforever/headless-ui/radio-group';
	import type { RadioProps } from './types.js';

	let { of, value, class: className, ...rest }: RadioProps<Value> = $props();
	// svelte-ignore state_referenced_locally a handle is made once, with its component
	const radio = createRadio(of, () => value, () => rest);
</script>

<input
	{...rest}
	{...radio.props}
	class={['radio', className]}
	data-invalid={radio.invalid || undefined}
	{@attach radio.attach}
/>

<style>
	.radio {
		appearance: none;
		display: inline-grid;
		place-content: center;
		flex: none;
		box-sizing: border-box;
		width: 1rem;
		height: 1rem;
		margin: 0;
		border: 1px solid var(--ui-input);
		border-radius: var(--ui-radius-full);
		background: transparent;
		box-shadow: var(--ui-shadow-xs);
		transition: border-color var(--ui-duration) var(--ui-ease);
	}
	.radio::before {
		content: '';
		width: 0.5rem;
		height: 0.5rem;
		border-radius: var(--ui-radius-full);
		background: var(--ui-primary);
		transform: scale(0);
		transition: transform var(--ui-duration) var(--ui-ease);
	}
	.radio:checked {
		border-color: var(--ui-primary);
	}
	.radio:checked::before {
		transform: scale(1);
	}
	.radio[data-invalid] {
		border-color: var(--ui-destructive);
	}
	.radio:focus-visible {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}
	.radio:disabled {
		opacity: 0.5;
	}
	/* Forced colours remove the dot's background, so the browser draws the whole radio. */
	@media (forced-colors: active) {
		.radio {
			appearance: auto;
		}
		.radio::before {
			content: none;
		}
	}
</style>
