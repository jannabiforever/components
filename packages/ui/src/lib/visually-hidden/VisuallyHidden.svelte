<script lang="ts">
	import type { VisuallyHiddenProps } from './types.js';

	let { children, class: className, ...rest }: VisuallyHiddenProps = $props();
</script>

<span {...rest} class={['visually-hidden', className]}>{@render children()}</span>

<style>
	.visually-hidden {
		position: absolute;
		width: 1px;
		height: 1px;
		margin: -1px;
		padding: 0;
		border: 0;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
</style>
