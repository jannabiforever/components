<!-- Only shows a key. It does not listen for it. -->
<script lang="ts">
	import type { MenuShortcutProps } from './types.js';

	let { class: className, children, ...rest }: MenuShortcutProps = $props();
</script>

<span {...rest} class={['shortcut', className]}>{@render children()}</span>

<style>
	.shortcut {
		margin-inline-start: auto;
		padding-inline-start: calc(var(--ui-space) * 4);
		color: var(--ui-muted-foreground);
		font-size: var(--ui-text-xs);
		letter-spacing: 0.1em;
	}
</style>
