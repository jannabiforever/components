# @jannabiforever/headless-effect

Lets [`headless-ui`](../headless-ui) behaviour run [Effect](https://effect.website) programs. It is a thin layer on top, so apps that don't use Effect can use `headless-ui` alone. `effect` 4 is a peer dependency.

This package is an experiment. Expect the API to change.

## `effectPress`

Runs an Effect on each press.

```svelte
<script lang="ts">
	import { effectPress } from '@jannabiforever/headless-effect';
	import { press } from '@jannabiforever/headless-ui';
	import { Effect } from 'effect';

	const save = effectPress(() =>
		saveDraft.pipe(Effect.catchTag('Offline', () => showOfflineNotice))
	);
</script>

<button {@attach press(() => ({ onpress: save.onpress }))} aria-busy={save.pending}>Save</button>
```

- **Errors:** an Effect that can still fail, or still needs a service, does not compile. An unexpected throw goes to `reportError`, the same as in a DOM event handler.
- **Repeated presses:** ignored while `pending`.
- **`preventDefault()`:** call `press.event.preventDefault()` before the first asynchronous step, or a form has already been submitted. Presses ignored while that Effect runs are stopped too.
- **Cancelling:** `cancel()` or destroying the component interrupts the Effect. Wrap work that must finish anyway in `Effect.uninterruptible`.

## Development

```sh
pnpm dev                                # try it in a browser
pnpm check                              # types, including the type tests in *.test-d.ts
pnpm exec playwright install chromium   # once, before the first test run
pnpm test                               # behaviour in a real browser
```

`check` and `test` build `headless-ui` first. Before `dev` on a fresh checkout, run `pnpm build:deps`.
