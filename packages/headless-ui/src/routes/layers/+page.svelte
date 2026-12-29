<!-- For `tests/layers.spec.ts`. The address sets the rules, such as ?dialog-popover=continue -->
<script lang="ts">
	import { page } from '$app/state';
	import * as Dialog from '#lib/dialog/index.js';
	import type { EscapeRules, LayerKind } from '#lib/layers/rules.js';
	import Level from './Level.svelte';

	const step = (below: LayerKind, above: LayerKind) =>
		page.url.searchParams.get(`${below}-${above}`) === 'continue' ? 'continue' : 'stop';
	const escape: EscapeRules = {
		dialog: { dialog: step('dialog', 'dialog'), popover: step('dialog', 'popover') },
		popover: { dialog: step('popover', 'dialog'), popover: step('popover', 'popover') }
	};
</script>

<Dialog.Provider {escape}><Level depth={1} /></Dialog.Provider>
