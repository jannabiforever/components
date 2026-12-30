<script lang="ts">
	import { DirectionProvider, directionOf, type Direction } from '#lib/direction/index.js';
	import Readout from './Readout.svelte';

	let direction = $state<Direction>('rtl');
	let dialog = $state<HTMLDialogElement>();
	let auto = $state('');
</script>

<h1>Direction</h1>
<p>Focus a button and press left or right. It shows which side the key points to.</p>
<button onclick={() => (direction = direction === 'rtl' ? 'ltr' : 'rtl')}>Switch</button>

<Readout name="Outside" />
<DirectionProvider {direction}>
	<Readout name="Provided" />
	<DirectionProvider direction="ltr">
		<Readout name="Nested" />
	</DirectionProvider>
	<button onclick={() => dialog?.showModal()}>Open dialog</button>
	<dialog bind:this={dialog}><Readout name="Dialog" /></dialog>
</DirectionProvider>

<div dir="rtl"><Readout name="Own dir" /></div>

<button dir="auto" onclick={(event) => (auto = directionOf(event.currentTarget))}>مرحبا</button>
<output aria-label="Auto">{auto}</output>
