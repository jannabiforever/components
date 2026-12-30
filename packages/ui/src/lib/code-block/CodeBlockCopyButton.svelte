<script lang="ts">
	import { createCopy } from '@jannabiforever/headless-ui/copy';
	import { IconButton } from '../button/index.js';
	import { Icon, IconFrame } from '../icon/index.js';
	import { VisuallyHidden } from '../visually-hidden/index.js';
	import type { CodeBlockCopyButtonProps } from './types.js';

	let {
		value,
		label = 'Copy',
		copiedLabel = 'Copied',
		failedLabel = 'Could not copy',
		variant = 'ghost',
		size = 'xs',
		onpress,
		...rest
	}: CodeBlockCopyButtonProps = $props();

	const clipboard = createCopy();
	const result = $derived(clipboard.state.name);
</script>

<IconButton
	{...rest}
	{label}
	{variant}
	{size}
	data-copy={result}
	onpress={(press) => {
		clipboard.copy(value);
		onpress?.(press);
	}}
>
	{#if result === 'copied'}
		<Icon name="check" />
	{:else if result === 'failed'}
		<Icon name="x" />
	{:else}
		<IconFrame>
			<rect x="9" y="9" width="11" height="11" rx="2" />
			<path d="M5 15a1 1 0 0 1-1-1V6a2 2 0 0 1 2-2h8a1 1 0 0 1 1 1" />
		</IconFrame>
	{/if}
</IconButton>
<VisuallyHidden role="status">
	{result === 'copied' ? copiedLabel : result === 'failed' ? failedLabel : ''}
</VisuallyHidden>
