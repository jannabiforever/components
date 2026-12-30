<!--
@component
A row with a chevron that opens and closes a `CollapsibleContent`. For any other look, spread
`trigger` on a button instead: `<Button {...files.trigger}>`.
-->
<script lang="ts">
	import { Icon } from '../icon/index.js';
	import type { CollapsibleTriggerProps } from './types.js';

	let { of, children, class: className, ...rest }: CollapsibleTriggerProps = $props();
</script>

<button {...rest} {...of.trigger} class={['trigger', className]}>
	<span>{@render children()}</span>
	<Icon name="chevron-down" class="chevron" />
</button>

<style>
	.trigger {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: calc(var(--ui-space) * 2);
		box-sizing: border-box;
		width: 100%;
		min-height: var(--ui-control-md);
		margin: 0;
		padding: calc(var(--ui-space) * 1.5) calc(var(--ui-space) * 3);
		border: 0;
		border-radius: var(--ui-radius-md);
		background: none;
		color: inherit;
		font: inherit;
		font-size: var(--ui-text-sm);
		font-weight: 500;
		line-height: 1.45;
		text-align: start;
		cursor: pointer;
		transition: background-color var(--ui-duration) var(--ui-ease);
	}
	.trigger:focus-visible {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}
	.trigger:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}
	@media (hover: hover) {
		.trigger:not(:disabled):hover {
			background: var(--ui-accent);
			color: var(--ui-accent-foreground);
		}
	}
	.trigger > :global(.chevron) {
		flex: none;
		font-size: var(--ui-text-md);
		color: var(--ui-muted-foreground);
		transition: rotate var(--ui-duration) var(--ui-ease);
	}
	.trigger[aria-expanded='true'] > :global(.chevron) {
		rotate: 180deg;
	}
</style>
