<script lang="ts">
	import { createFieldSet } from '@jannabiforever/headless-ui/field';
	import type { FieldSetProps } from './types.js';

	let { children, invalid, disabled, class: className, ...rest }: FieldSetProps = $props();

	const uid = $props.id();
	const set = createFieldSet(uid, () => ({
		invalid,
		disabled,
		'aria-describedby': rest['aria-describedby']
	}));
</script>

<fieldset {...rest} {...set.props} class={['field-set', className]} data-invalid={set.invalid || undefined}>
	{@render children()}
</fieldset>

<style>
	.field-set {
		display: flex;
		flex-direction: column;
		gap: calc(var(--ui-space) * 4);
		min-width: 0;
		margin: 0;
		padding: 0;
		border: 0;
	}
	.field-set:disabled > :global(:is(.field-legend, .field-description)) {
		opacity: 0.5;
	}
</style>
