<script lang="ts">
	import * as Popover from '#lib/popover/index.js';

	const size = Popover.use({ outsideClick: 'close', focusOnOpen: 'stay' });
	const long = Popover.use({ outsideClick: 'stay', focusOnOpen: 'move' });
</script>

<p>
	<button {@attach size.trigger}>Size</button>
	<button {@attach long.trigger}>Terms</button>
</p>

<Popover.Content of={size} align="start">
	{#snippet children(close)}
		<Popover.Title>Size</Popover.Title>
		<Popover.Description>How large the picture is.</Popover.Description>
		<p><label>Width <input value="100%" size="8" /></label></p>
		<button onclick={close}>Done</button>
	{/snippet}
</Popover.Content>

<Popover.Content of={long} side="right">
	{#snippet children(close)}
		<Popover.Title>Terms</Popover.Title>
		{#each { length: 40 }, i (i)}<p>Paragraph {i + 1}</p>{/each}
		<button onclick={close}>Agree</button>
	{/snippet}
</Popover.Content>
