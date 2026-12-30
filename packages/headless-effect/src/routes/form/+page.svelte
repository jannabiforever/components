<script lang="ts">
	import { press } from '@jannabiforever/headless-ui';
	import { Effect } from 'effect';
	import { effectPress } from '#lib';

	let prevent = $state(true);
	let submits = $state(0);
	let runs = $state(0);

	const send = effectPress({
		whilePending: 'ignore',
		run: (press) =>
			Effect.gen(function* () {
				if (prevent) press.event.preventDefault();
				runs++;
				yield* Effect.sleep(400);
			})
	});
</script>

<h1>effectPress in a form</h1>
<form
	onsubmit={(event) => {
		event.preventDefault();
		submits++;
	}}
>
	<button {@attach press(() => ({ onpress: send.onpress }))} aria-busy={send.pending}>Send</button>
</form>
<label><input type="checkbox" bind:checked={prevent} /> Prevent submit</label>
<p>Effects run: <output data-testid="runs">{runs}</output></p>
<p>Native submits: <output data-testid="submits">{submits}</output></p>
