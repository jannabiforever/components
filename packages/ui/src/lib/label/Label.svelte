<script lang="ts">
	import type { LabelProps } from './types.js';

	let { children, disabled = false, class: className, ...rest }: LabelProps = $props();
</script>

<label {...rest} class={['label', className]} data-disabled={disabled || undefined}>
	{@render children()}
</label>

<style>
	.label {
		display: flex;
		align-items: center;
		gap: calc(var(--ui-space) * 2);
		/* Empty space beside the text should not click the control. */
		width: fit-content;
		font-size: var(--ui-text-sm);
		font-weight: 500;
		line-height: 1.375;
		/* Otherwise a double click on the label selects its text. */
		user-select: none;
	}
	/* Not `opacity`, which would dim a disabled control inside the label twice. */
	.label[data-disabled],
	.label:has(:global(:disabled, [aria-disabled='true'])) {
		color: color-mix(in oklab, currentColor 50%, transparent);
	}
</style>
