<script lang="ts">
	import { fieldLabel } from '@jannabiforever/headless-ui/field';
	import type { FieldLabelProps } from './types.js';

	let { children, class: className, ...rest }: FieldLabelProps = $props();
	const label = fieldLabel(() => rest);
</script>

<label {...rest} {...label.props} class={['field-label', className]}>{@render children()}</label>

<style>
	.field-label {
		width: fit-content;
		font-size: var(--ui-text-sm);
		font-weight: 500;
		line-height: 1.375;
		/* Otherwise a double click on the label selects its text. */
		user-select: none;
	}
</style>
