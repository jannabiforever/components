<!-- A text field that searches a list of commands, on the page itself. -->
<script lang="ts" generics="const Entry extends CommandEntry">
	import { commandEntries } from '@jannabiforever/headless-ui/command';
	import CommandView from './CommandView.svelte';
	import type { CommandEntry, CommandItemOf, CommandProps } from './types.js';

	let {
		commands,
		onchoose,
		label,
		empty,
		loading,
		placeholder,
		query = $bindable(''),
		item,
		matcher,
		edge,
		class: className,
		...rest
	}: CommandProps<Entry> = $props();
</script>

<div class={['command', className]}>
	<CommandView
		commands={commandEntries(commands)}
		{onchoose}
		{label}
		{empty}
		{loading}
		{placeholder}
		bind:query
		{item}
		{matcher}
		{edge}
		input={rest}
	/>
</div>

<style>
	.command {
		display: flex;
		flex-direction: column;
		box-sizing: border-box;
		width: 100%;
		overflow: hidden;
		border: 1px solid var(--ui-border);
		border-radius: var(--ui-radius-lg);
		background: var(--ui-popover);
		color: var(--ui-popover-foreground);
		font-size: var(--ui-text-sm);
	}
	.command:has(:global(input:focus-visible)) {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}
</style>
