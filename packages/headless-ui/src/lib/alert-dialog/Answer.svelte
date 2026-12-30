<!-- The button behind both Cancel and Action. -->
<script lang="ts">
	import { press } from '../press.svelte.js';
	import { getAlertDialog, type AlertChoice } from './alert-dialog.svelte.js';
	import type { AnswerProps } from './types.js';

	let { choice, disabled, children, ...rest }: AnswerProps & { choice: AlertChoice } = $props();
	const { answer } = getAlertDialog();
</script>

<!-- `press` ignores an Enter still held from opening this, which would answer at once. -->
<button
	{...rest}
	type="button"
	{disabled}
	{@attach press(() => ({ disabled, onpress: () => answer(choice) }))}
>
	{@render children()}
</button>
