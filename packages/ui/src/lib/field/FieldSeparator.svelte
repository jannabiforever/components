<script lang="ts">
	import type { FieldSeparatorProps } from './types.js';

	let { children, class: className, ...rest }: FieldSeparatorProps = $props();
</script>

{#if children}
	<!-- Not role="separator", which would hide the text from screen readers. -->
	<div {...rest} class={['field-separator', className]}>{@render children()}</div>
{:else}
	<hr {...rest} class={['field-separator', className]} />
{/if}

<style>
	.field-separator {
		width: 100%;
		margin: 0;
		border: 0;
	}
	hr.field-separator {
		border-top: 1px solid var(--ui-border);
	}
	div.field-separator {
		display: flex;
		align-items: center;
		gap: calc(var(--ui-space) * 2);
		color: var(--ui-muted-foreground);
		font-size: var(--ui-text-sm);
	}
	div.field-separator::before,
	div.field-separator::after {
		content: '';
		flex: 1;
		border-top: 1px solid var(--ui-border);
	}
</style>
