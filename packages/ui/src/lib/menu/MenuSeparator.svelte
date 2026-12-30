<script lang="ts">
	import type { MenuSeparatorProps } from './types.js';

	let { class: className, ...rest }: MenuSeparatorProps = $props();
</script>

<div role="separator" {...rest} class={['separator', className]}></div>

<style>
	.separator {
		height: 1px;
		margin: var(--ui-space) calc(var(--ui-space) * -1);
		background: var(--ui-border);
	}
</style>
