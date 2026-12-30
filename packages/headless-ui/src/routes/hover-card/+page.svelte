<script lang="ts">
	import * as Dialog from '#lib/dialog/index.js';
	import * as HoverCard from '#lib/hover-card/index.js';
	import * as Tooltip from '#lib/tooltip/index.js';
	import InDialog from './InDialog.svelte';

	const escape: Dialog.EscapeRules = {
		dialog: { dialog: 'stop', popover: 'stop' },
		popover: { dialog: 'stop', popover: 'stop' }
	};
	const delays = { openDelay: 100, closeDelay: 250 };
	const ada = HoverCard.use(delays);
	const grace = HoverCard.use(delays);
	const tip = Tooltip.use({
		openDelay: 0,
		closeDelay: 200,
		group: Tooltip.createGroup({ skipDelayFor: 300 })
	});
	let removed = $state(false);
</script>

<h1>Hover card</h1>
<p>
	Written by <a href="#ada" {@attach ada.trigger}>Ada</a>, then by
	<a href="#grace" {@attach grace.trigger}>Grace</a>. <a href="#next">Next</a>
</p>
<p><label><input type="checkbox" bind:checked={removed} /> Remove Ada's card</label></p>

<!-- Far from its trigger in the document, to show that Tab still goes into it. -->
{#if !removed}
	<HoverCard.Content of={ada} aria-label="About Ada" gap={8}>
		<p>Wrote the first program.</p>
		<button {@attach tip.trigger}>Follow</button>
		<a href="#notes">Notes</a>
		<Tooltip.Content of={tip} side="right">Get her news</Tooltip.Content>
	</HoverCard.Content>
{/if}
<HoverCard.Content of={grace} aria-label="About Grace" side="right">
	Wrote a compiler.
</HoverCard.Content>

<!-- Only the dialog needs it. -->
<Dialog.Provider {escape}><InDialog {delays} /></Dialog.Provider>
