<script lang="ts">
	import type { TypographyScrollProps } from './types.js';

	let { label, children, class: className, ...rest }: TypographyScrollProps = $props();
</script>

<!-- Safari does not make a scrolling area focusable by itself. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
	role="region"
	tabindex="0"
	{...rest}
	aria-label={label}
	class={['typography-scroll', className]}
	data-typography="scroll"
>
	{@render children()}
</div>

<style>
	.typography-scroll {
		overflow-x: auto;
	}
	.typography-scroll:focus-visible {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}
</style>
