# @jannabiforever/headless-effect

Lets [`headless-ui`](../headless-ui) behaviour run [Effect](https://effect.website) programs. It is a thin layer on top, so apps that don't use Effect can use `headless-ui` alone. `effect` 4 (any version from 4.0.0) is a peer dependency.

This package is an experiment. Expect the API to change.

## `effectPress`

Runs an Effect on each press.

```svelte
<script lang="ts">
	import { effectPress } from '@jannabiforever/headless-effect';
	import { press } from '@jannabiforever/headless-ui';
	import { Effect } from 'effect';

	const save = effectPress({
		whilePending: 'ignore',
		run: () => saveDraft.pipe(Effect.catchTag('Offline', () => showOfflineNotice))
	});
</script>

<button {@attach press(() => ({ onpress: save.onpress }))} aria-busy={save.pending}>Save</button>
```

- **Errors:** an Effect that can still fail, or still needs a service, does not compile. An unexpected throw goes to `reportError`, the same as in a DOM event handler.
- **Repeated presses:** `whilePending` says what a press does while an earlier one is running. It has no default.
  - `'ignore'` drops it. For work that must not run twice, such as saving.
  - `'restart'` interrupts the earlier Effect and starts again. For work where only the latest counts, such as refreshing. It does not wait for the earlier cleanup.
- **`preventDefault()`:** call `press.event.preventDefault()` before the first asynchronous step, or a form has already been submitted. Presses ignored while that Effect runs are stopped too.
- **Cancelling:** `cancel()` or destroying the component interrupts the Effect. Wrap work that must finish anyway in `Effect.uninterruptible`.

[RULES.md](RULES.md) shows what happens in each state. It is written from the tables that run.

## Development

```sh
pnpm dev                                # try it in a browser
pnpm check                              # types, including the type tests in *.test-d.ts
pnpm exec playwright install            # once, before the first test run
pnpm test                               # behaviour in Chromium, Firefox and WebKit
pnpm rules                              # rewrite RULES.md after changing a rule
```

`check` and `test` build `headless-ui` first. Before `dev` on a fresh checkout, run `pnpm build:deps`.
