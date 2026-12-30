<script lang="ts">
	import type { AlertTitleProps } from './types.js';

	let { children, class: className, ...rest }: AlertTitleProps = $props();
</script>

<div {...rest} class={['alert-title', className]}>{@render children()}</div>

<style>
	.alert-title {
		font-weight: 500;
	}

	.alert-title :global(a) {
		color: inherit;
		text-decoration: underline;
		text-underline-offset: 3px;
	}
</style>
