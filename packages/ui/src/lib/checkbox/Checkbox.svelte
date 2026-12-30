<script lang="ts">
	import { createCheckbox } from '@jannabiforever/headless-ui/checkbox';
	import type { CheckboxProps } from './types.js';

	let {
		defaultChecked,
		checked = $bindable(defaultChecked ?? false),
		oncheckedchange,
		class: className,
		...rest
	}: CheckboxProps = $props();
	const checkbox = createCheckbox(
		{ get: () => checked, set: (next) => (checked = next) },
		() => ({ ...rest, defaultChecked, oncheckedchange })
	);
</script>

<input {...rest} {...checkbox.props} class={['checkbox', className]} {@attach checkbox.attach} />

<style>
	.checkbox {
		appearance: none;
		display: inline-grid;
		place-content: center;
		flex: none;
		box-sizing: border-box;
		width: 1rem;
		height: 1rem;
		/* As tall as one line of a FieldLabel, so it lines up with the first of several. */
		margin: 0.1rem 0;
		border: 1px solid var(--ui-input);
		border-radius: calc(var(--ui-radius-sm) * 2 / 3);
		background: transparent;
		box-shadow: var(--ui-shadow-xs);
		/* The mark is a background, which browsers leave out when printing. */
		print-color-adjust: exact;
		transition:
			border-color var(--ui-duration) var(--ui-ease),
			background-color var(--ui-duration) var(--ui-ease);
	}
	/* Drawn with clip-path, because a strict content security policy blocks an SVG in a data URL. */
	.checkbox::before {
		content: '';
		width: 0.875rem;
		height: 0.875rem;
		background: var(--ui-primary-foreground);
		opacity: 0;
		clip-path: polygon(
			25.3% 47.7%,
			39.6% 62%,
			74.8% 26.8%,
			83.6% 35.7%,
			39.6% 79.7%,
			16.4% 56.5%
		);
	}
	.checkbox:indeterminate::before {
		clip-path: inset(43.75% 18.75%);
	}
	.checkbox:is(:checked, :indeterminate) {
		border-color: var(--ui-primary);
		background: var(--ui-primary);
	}
	.checkbox:is(:checked, :indeterminate)::before {
		opacity: 1;
	}
	.checkbox[aria-invalid]:not([aria-invalid='false']) {
		border-color: var(--ui-destructive);
	}
	.checkbox:focus-visible {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}
	.checkbox:disabled {
		opacity: 0.5;
	}
	/* Forced colours remove the backgrounds, so the browser draws the whole checkbox. */
	@media (forced-colors: active) {
		.checkbox {
			appearance: auto;
		}
		.checkbox::before {
			content: none;
		}
	}
</style>
