<script lang="ts">
	import { Icon } from '#lib/icon/index.js';
	import { TooltipContent, useTooltip } from '#lib/tooltip/index.js';

	const add = useTooltip();
	const search = useTooltip();
	const remove = useTooltip();
	const right = useTooltip({ openDelay: 0 });
	const long = useTooltip();
</script>

<h1>Tooltip</h1>
<p class="row">
	<button aria-label="Add" {@attach add.trigger}><Icon name="plus" /></button>
	<button aria-label="Search" {@attach search.trigger}><Icon name="search" /></button>
	<!-- A `disabled` button takes no focus, so the keyboard could not read why. -->
	<button aria-label="Remove" aria-disabled="true" {@attach remove.trigger}><Icon name="x" /></button>
	<button {@attach right.trigger}>Right</button>
	<button {@attach long.trigger}>Long</button>
</p>
<TooltipContent of={add}>Add to library</TooltipContent>
<TooltipContent of={search}>Search <kbd>⌘K</kbd></TooltipContent>
<TooltipContent of={remove} side="bottom">Nothing is selected</TooltipContent>
<TooltipContent of={right} side="right">Shows without a delay</TooltipContent>
<TooltipContent of={long}>
	A tooltip that has more to say wraps its text over several lines, and stays inside the window.
</TooltipContent>

<style>
	.row {
		display: flex;
		gap: calc(var(--ui-space) * 2);
		padding: calc(var(--ui-space) * 12);
	}
	button {
		min-width: var(--ui-control-md);
		height: var(--ui-control-md);
		border: 1px solid var(--ui-input);
		border-radius: var(--ui-radius-md);
		background: var(--ui-background);
		color: inherit;
		font: inherit;
	}
	button:focus-visible {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}
	button[aria-disabled='true'] {
		opacity: 0.5;
	}
	kbd {
		font: inherit;
		opacity: 0.7;
	}
</style>
