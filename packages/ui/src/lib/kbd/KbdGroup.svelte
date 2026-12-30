<script lang="ts">
	import type { KbdGroupProps } from './types.js';

	let { children, class: className, ...rest }: KbdGroupProps = $props();
</script>

<!-- HTML's way to mark up a shortcut: a <kbd> around one <kbd> per key. -->
<kbd {...rest} class={['kbd-group', className]}>{@render children()}</kbd>

<style>
	.kbd-group {
		display: inline-flex;
		align-items: center;
		gap: var(--ui-space);
		font-family: inherit;
		font-size: inherit;
		vertical-align: middle;
	}
</style>
