<script lang="ts">
	import { getPlace } from './place.js';
	import type { ItemSeparatorProps } from './types.js';

	let { class: className, ...rest }: ItemSeparatorProps = $props();

	if (getPlace() !== 'group') throw new Error('ItemSeparator must be directly inside an ItemGroup.');
</script>

<!-- A `li`, because an `hr` is not allowed directly inside a `ul`. -->
<li {...rest} aria-hidden="true" class={['separator', className]} data-item-separator></li>

<style>
	/* The line is a border, not a background: forced colours mode removes backgrounds. */
	.separator {
		border-block-start: 1px solid var(--ui-border);
	}
</style>
