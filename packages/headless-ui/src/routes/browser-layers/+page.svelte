<!-- Plain elements, so that the tests can check `browserEscape`. -->
<script lang="ts">
	const levels = [1, 2, 3];
	const dialogs: (HTMLDialogElement | undefined)[] = $state([]);
	let popover = $state.raw<HTMLElement>();
	const open = (level: number) => dialogs[level]?.showModal();
</script>

<button onclick={() => open(1)}>open dialog 1</button>
<button onclick={() => levels.forEach(open)}>open all</button>

{#each levels as level (level)}
	<dialog bind:this={dialogs[level]}>
		<h2>dialog</h2>
		{#if level < levels.length}
			<button onclick={() => open(level + 1)}>open dialog {level + 1}</button>
		{/if}
		{#if level === 1}
			<button onclick={() => popover?.showPopover()}>open popover 2</button>
			<div popover="auto" bind:this={popover}>
				<h2>popover</h2>
				<button onclick={() => open(3)}>open dialog 3 from popover</button>
			</div>
		{/if}
	</dialog>
{/each}
