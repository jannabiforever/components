<script lang="ts">
	import * as Dialog from '#lib/dialog/index.js';
	import * as Popover from '#lib/popover/index.js';

	let { outsideClick, focusOnOpen }: Popover.PopoverOptions = $props();
	let closed = $state(0);
	let mounted = $state(true);
	let removable = $state(true);
	let error = $state('');

	// svelte-ignore state_referenced_locally
	const main = Popover.use({ outsideClick, focusOnOpen, onclose: () => closed++ });
	const nested = Popover.use({ outsideClick: 'close', focusOnOpen: 'stay' });
	const other = Popover.use({ outsideClick: 'close', focusOnOpen: 'stay' });
	const dialog = Dialog.use();

	function openMainFromDialog() {
		try {
			main.open();
		} catch (caught) {
			error = String(caught);
		}
	}
</script>

<button {@attach main.trigger}>main</button>
<button {@attach other.trigger}>other</button>
<button onclick={() => dialog.open()}>dialog</button>
<button onclick={() => setTimeout(() => main.close(), 300)}>close main soon</button>
<input aria-label="outside" />
<input aria-label="part" {@attach main.part} />
<p>Some text on the page</p>
<output>{closed}</output>
<p id="error">{error}</p>

{#if mounted}
	<section>
		<Popover.Content of={main}>
			{#snippet children(close)}
				<Popover.Title>Main</Popover.Title>
				<Popover.Description>What it is for</Popover.Description>
				<p>Some text inside</p>
				<button onclick={close}>close</button>
				<button {@attach nested.trigger}>nested</button>
				<button onclick={() => dialog.open()}>dialog from main</button>
				<button onclick={() => (mounted = false)}>unmount</button>
				{#if removable}
					<button onclick={() => (removable = false)}>remove me</button>
				{/if}
				<Popover.Content of={nested}>
					{#snippet children()}
						<p>nested content</p>
						<button onclick={() => main.close()}>close both</button>
					{/snippet}
				</Popover.Content>
			{/snippet}
		</Popover.Content>
	</section>
{/if}
<Popover.Content of={other}>{#snippet children()}other content{/snippet}</Popover.Content>
<Dialog.Content of={dialog}>
	{#snippet children()}
		<h2>dialog content</h2>
		<button onclick={openMainFromDialog}>main from dialog</button>
	{/snippet}
</Dialog.Content>
