<!-- Type tests for `press` as it is written in a template. `pnpm run check` verifies them. -->
<script lang="ts">
	import type { Attachment } from 'svelte/attachments';
	import { press } from './index.js';

	// @ts-expect-error a div is not a button
	export const wrongElement: Attachment<HTMLDivElement> = press<HTMLButtonElement>(() => ({}));
</script>

<button
	{@attach press(() => ({
		onpress: (press) => {
			press.currentTarget.focus();
			// @ts-expect-error not on an element, so `currentTarget` must not be `any`
			void press.currentTarget.nonsense;
		}
	}))}
>
	Inferred
</button>
<button
	{@attach press<HTMLButtonElement>(() => ({
		onpress: (press) => void press.currentTarget.form
	}))}
>
	Named
</button>
