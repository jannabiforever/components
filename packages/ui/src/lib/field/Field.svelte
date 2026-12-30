<script lang="ts">
	import { createField } from '@jannabiforever/headless-ui/field';
	import type { FieldProps } from './types.js';

	let {
		children,
		invalid,
		required,
		disabled,
		orientation = 'vertical',
		variant = 'plain',
		class: className,
		...rest
	}: FieldProps = $props();

	const uid = $props.id();
	const field = createField(uid, () => ({ invalid, required, disabled }));
</script>

<div
	{...rest}
	class={['field', className]}
	data-orientation={orientation}
	data-variant={variant}
	data-invalid={field.invalid || undefined}
	data-disabled={field.disabled || undefined}
>
	{@render children()}
</div>

<style>
	.field {
		display: flex;
		flex-direction: column;
		gap: calc(var(--ui-space) * 2);
		width: 100%;
		min-width: 0;
		box-sizing: border-box;
	}
	.field[data-orientation='horizontal'] {
		flex-direction: row;
		align-items: center;
	}
	/* Text of several lines beside a control lines up with the first. */
	.field[data-orientation='horizontal']:has(> :global(.field-content)) {
		align-items: flex-start;
	}
	/* All the room beside a checkbox, and half of it beside a full-width input. */
	.field[data-orientation='horizontal'] > :global(:is(.field-label, .field-title, .field-content)) {
		flex: 1 0 50%;
	}
	/* 28rem of the FieldGroup, not of the window. */
	@container field-group (min-width: 28rem) {
		.field[data-orientation='responsive'] {
			flex-direction: row;
			align-items: center;
		}
		.field[data-orientation='responsive']:has(> :global(.field-content)) {
			align-items: flex-start;
		}
		.field[data-orientation='responsive']
			> :global(:is(.field-label, .field-title, .field-content)) {
			flex: 1 0 50%;
		}
	}

	.field[data-invalid] :global(:is(.field-label, .field-title)) {
		color: var(--ui-destructive);
	}
	.field[data-disabled] :global(:is(.field-label, .field-title, .field-description)) {
		opacity: 0.5;
	}

	.field[data-variant='card'] {
		position: relative;
		padding: calc(var(--ui-space) * 4);
		border: 1px solid var(--ui-border);
		border-radius: var(--ui-radius-md);
		transition:
			border-color var(--ui-duration) var(--ui-ease),
			background-color var(--ui-duration) var(--ui-ease);
	}
	.field[data-variant='card']:has(:global(:is(input:checked, [aria-checked='true']))) {
		border-color: var(--ui-primary);
		background: color-mix(in oklab, var(--ui-primary) 5%, transparent);
	}
	.field[data-variant='card'][data-invalid] {
		border-color: var(--ui-destructive);
	}
	/* The label covers the card, so a click anywhere is a click on the label. */
	.field[data-variant='card'] :global(.field-label)::after {
		content: '';
		position: absolute;
		inset: 0;
	}
	/* The control and any links stay on top. :where() lets a component's own position win. */
	:where(.field[data-variant='card']) :global(:where(a, button, input, select, textarea, [role])) {
		position: relative;
		z-index: 1;
	}
</style>
