<script lang="ts">
	import { useCollapsible, CollapsibleContent } from '../collapsible/index.js';
	import { Icon } from '../icon/index.js';
	import type { TraceCollapsibleProps } from './types.js';

	let {
		line,
		children,
		open = $bindable(false),
		onopenchange,
		class: className,
		...rest
	}: TraceCollapsibleProps = $props();

	const id = $props.id();
	const row = useCollapsible(id, {
		get open() {
			return open;
		},
		onopenchange(next, cause) {
			open = next;
			onopenchange?.(next, cause);
		}
	});
	$effect.pre(() => {
		row.open = open;
	});
</script>

<div {...rest} class={['row', className]}>
	<button {...row.trigger}>
		{@render line()}
		<Icon name="chevron-right" class="chevron" />
	</button>
	<CollapsibleContent of={row}>
		<div class="detail">{@render children()}</div>
	</CollapsibleContent>
</div>

<style>
	.row {
		width: 100%;
	}
	button > :global(.chevron) {
		transition: rotate var(--ui-duration) var(--ui-ease);
	}
	button[aria-expanded='true'] > :global(.chevron) {
		rotate: 90deg;
	}
	button:dir(rtl) > :global(.chevron) {
		scale: -1 1;
	}
	button[aria-expanded='true']:dir(rtl) > :global(.chevron) {
		rotate: -90deg;
	}
	/* The rule runs under the middle of the icon, and the text lines up with the title. */
	.detail {
		margin-top: calc(var(--ui-space) * 2);
		margin-inline-start: calc(var(--ui-space) * 2 - 1px);
		padding-inline-start: calc(var(--ui-space) * 4);
		border-inline-start: 1px solid var(--ui-border);
		color: var(--ui-muted-foreground);
		font-size: var(--ui-text-sm);
		line-height: 1.25rem;
		overflow-wrap: anywhere;
	}
</style>
