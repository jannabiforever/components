<script lang="ts">
	import { press } from '@jannabiforever/headless-ui';
	import { Data, Effect } from 'effect';
	import { untrack } from 'svelte';
	import { effectPress, type EffectPress, type WhilePending } from '#lib';

	type Mode =
		| 'save'
		| 'offline'
		| 'instant'
		| 'bug'
		| 'throw'
		| 'uninterruptible'
		| 'slow cleanup'
		| 'cancels itself'
		| 'hides itself';
	type Props = { mode: Mode; whilePending: WhilePending; log: (line: string) => void; hide: () => void };
	let { mode, whilePending, log, hide }: Props = $props();

	class Offline extends Data.TaggedError('Offline')<{}> {}

	const say = (line: string) => Effect.sync(() => log(line));

	/** Stands in for a request. Remove a handler below to see the compile error. */
	const request = (mode: Mode) =>
		Effect.gen(function* () {
			yield* say('started');
			if (mode === 'cancels itself') save.cancel();
			if (mode === 'hides itself') hide();
			if (mode === 'instant') return yield* say('saved');
			if (mode === 'bug') return yield* Effect.die(new Error('bug in the Effect'));
			yield* Effect.sleep(400);
			if (mode === 'offline') return yield* Effect.fail(new Offline());
			yield* say('saved');
		}).pipe(
			Effect.onInterrupt(() =>
				(mode === 'slow cleanup' ? Effect.sleep(400) : Effect.void).pipe(
					Effect.andThen(say('interrupted'))
				)
			)
		);

	const save: EffectPress = effectPress({
		// Fixed for the life of a button. The page recreates it when the choice changes.
		whilePending: untrack(() => whilePending),
		run() {
			if (mode === 'throw') throw new Error('bug in the handler');
			const handled = request(mode).pipe(Effect.catchTag('Offline', () => say('offline')));
			return mode === 'uninterruptible' ? Effect.uninterruptible(handled) : handled;
		}
	});
</script>

<button {@attach press(() => ({ onpress: save.onpress }))} aria-busy={save.pending}>
	{save.pending ? 'Saving…' : 'Save'}
</button>
<button onclick={save.cancel}>Cancel</button>
