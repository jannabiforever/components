<script lang="ts">
	import type { TraceIconProps } from './types.js';

	let { children, class: className, ...rest }: TraceIconProps = $props();
</script>

<span {...rest} aria-hidden="true" class={['icon', className]}>
	{@render children()}
</span>

<style>
	.icon {
		display: inline-flex;
		flex-shrink: 0;
		/* Icons take their size from the font. */
		font-size: var(--ui-text-md);
	}
	/* Only the icon, because fainter text would be too hard to read. */
	:global([data-status='pending']) > .icon {
		opacity: 0.5;
	}
</style>
