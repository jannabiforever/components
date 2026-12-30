<script lang="ts">
	import type { CodeBlockPartProps } from './types.js';

	let { children, class: className, ...rest }: CodeBlockPartProps = $props();
</script>

<div {...rest} class={['actions', className]}>{@render children()}</div>

<style>
	.actions {
		display: flex;
		align-items: center;
		gap: var(--ui-space);
		margin-inline-start: auto;
	}

	/* Without a header, the actions float over the code. */
	:global([data-code-block]) > .actions {
		position: absolute;
		z-index: 1;
		inset-block-start: calc(var(--ui-space) * 2);
		inset-inline-end: calc(var(--ui-space) * 2);
		border-radius: var(--ui-radius-md);
		background: var(--ui-card);
	}

	/* Where nothing can hover, they always show. */
	@media (hover: hover) {
		:global([data-code-block]) > .actions {
			opacity: 0;
			transition: opacity var(--ui-duration) var(--ui-ease);
		}
		:global([data-code-block]:is(:hover, :focus-within)) > .actions {
			opacity: 1;
		}
	}
</style>
