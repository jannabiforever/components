<script lang="ts">
	import type { ButtonGroupSeparatorProps } from './types.js';

	let { class: className, ...rest }: ButtonGroupSeparatorProps = $props();
</script>

<!-- Only a look, so it has no role. -->
<div {...rest} class={['separator', className]}></div>

<style>
	/* A flex item, so this is a width in a row and a height in a column. */
	.separator {
		flex: 0 0 1px;
		align-self: stretch;
		background: var(--ui-input);
	}
</style>
