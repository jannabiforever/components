<script lang="ts">
	import { press } from '@jannabiforever/headless-ui';
	import { Data, Effect } from 'effect';
	import { effectPress } from '#lib';

	type Mode = 'save' | 'offline' | 'instant' | 'bug' | 'throw' | 'uninterruptible' | 'slow cleanup';
	let { mode, log }: { mode: Mode; log: (line: string) => void } = $props();

	class Offline extends Data.TaggedError('Offline')<{}> {}

	const say = (line: string) => Effect.sync(() => log(line));

	/** Stands in for a request. Remove a handler below to see the compile error. */
	const request = Effect.gen(function* () {
		yield* say('started');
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

	const save = effectPress(() => {
		if (mode === 'throw') throw new Error('bug in the handler');
		const handled = request.pipe(Effect.catchTag('Offline', () => say('offline')));
		return mode === 'uninterruptible' ? Effect.uninterruptible(handled) : handled;
	});
</script>

<button {@attach press(() => ({ onpress: save.onpress }))} aria-busy={save.pending}>
	{save.pending ? 'Saving…' : 'Save'}
</button>
<button onclick={save.cancel}>Cancel</button>
