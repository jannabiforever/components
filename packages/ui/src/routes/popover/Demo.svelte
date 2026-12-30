<script lang="ts">
	import {
		PopoverContent,
		PopoverDescription,
		PopoverTitle,
		usePopover
	} from '#lib/popover/index.js';

	const size = usePopover({ outsideClick: 'close', focusOnOpen: 'stay' });
	const long = usePopover({ outsideClick: 'stay', focusOnOpen: 'move' });
</script>

<p>
	<button {@attach size.trigger}>Size</button>
	<button {@attach long.trigger}>Terms</button>
</p>

<PopoverContent of={size} align="start">
	{#snippet children(close)}
		<PopoverTitle>Size</PopoverTitle>
		<PopoverDescription>How large the picture is.</PopoverDescription>
		<p><label>Width <input value="100%" size="8" /></label></p>
		<button onclick={close}>Done</button>
	{/snippet}
</PopoverContent>

<PopoverContent of={long} side="right">
	{#snippet children(close)}
		<PopoverTitle>Terms</PopoverTitle>
		{#each { length: 40 }, i (i)}<p>Paragraph {i + 1}</p>{/each}
		<button onclick={close}>Agree</button>
	{/snippet}
</PopoverContent>
