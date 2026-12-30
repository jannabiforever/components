<script lang="ts">
	import { inputControl } from '@jannabiforever/headless-ui/field';
	import { on } from 'svelte/events';
	import type { SwitchProps } from './types.js';

	let {
		checked = $bindable(),
		oncheckedchange,
		size = 'default',
		class: className,
		...rest
	}: SwitchProps = $props();
	const control = inputControl(() => rest);

	// Svelte leaves defaultChecked out of the server's HTML when `checked` is there but undefined.
	// svelte-ignore state_referenced_locally only the start matters
	checked ??= rest.defaultChecked;

	// Not an onchange attribute: that runs before bind:checked, which would undo a handler that sets
	// `checked` itself.
	const notify = (input: HTMLInputElement) =>
		on(input, 'change', () => oncheckedchange?.(input.checked));
</script>

<input
	{...rest}
	{...control.props}
	type="checkbox"
	role="switch"
	class={['switch', className]}
	data-size={size}
	bind:checked
	{@attach notify}
/>

<style>
	.switch {
		--_thumb: 1rem;
		appearance: none;
		position: relative;
		display: inline-flex;
		flex: none;
		box-sizing: border-box;
		width: 2rem;
		height: calc(var(--_thumb) + 4px);
		margin: 0;
		padding: 1px;
		border: 1px solid transparent;
		border-radius: var(--ui-radius-full);
		background: var(--ui-input);
		transition: background-color var(--ui-duration) var(--ui-ease);
	}
	.switch[data-size='sm'] {
		--_thumb: 0.75rem;
		width: 1.5rem;
	}
	.switch::before {
		content: '';
		width: var(--_thumb);
		height: var(--_thumb);
		border-radius: var(--ui-radius-full);
		background: light-dark(var(--ui-background), var(--ui-foreground));
		box-shadow: var(--ui-shadow-xs);
		/* A margin, because a translate does not follow the text direction. */
		transition:
			margin-inline-start var(--ui-duration) var(--ui-ease),
			background-color var(--ui-duration) var(--ui-ease);
	}
	/* Makes the area to press at least 24px high. */
	.switch::after {
		content: '';
		position: absolute;
		inset: -5px 0;
	}
	.switch:checked {
		background-color: var(--ui-primary);
	}
	.switch:checked::before {
		margin-inline-start: calc(100% - var(--_thumb));
		background: var(--ui-primary-foreground);
	}
	.switch[aria-invalid]:not([aria-invalid='false']) {
		border-color: var(--ui-destructive);
	}
	.switch:focus-visible {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}
	.switch:disabled {
		cursor: not-allowed;
		opacity: 0.5;
	}

	/* Forced colours would paint the track and the thumb the same. */
	@media (forced-colors: active) {
		.switch {
			border-color: ButtonText;
			background-color: ButtonFace;
		}
		.switch::before {
			background: ButtonText;
		}
		.switch:checked {
			border-color: Highlight;
			background-color: Highlight;
		}
		.switch:checked::before {
			background: HighlightText;
		}
		.switch:disabled {
			border-color: GrayText;
			opacity: 1;
		}
		.switch:disabled::before {
			background: GrayText;
		}
		.switch:disabled:checked {
			background-color: GrayText;
		}
		.switch:disabled:checked::before {
			background: Canvas;
		}
	}
</style>
