<script lang="ts">
	import { untrack } from 'svelte';
	import { inputControl } from '@jannabiforever/headless-ui/field';
	import type { InputProps } from './types.js';
	import styles from './input.module.css';

	let { value = $bindable(), class: className, ...rest }: InputProps = $props();
	const control = inputControl(() => rest);
	// What a form reset goes back to. The browser alone would go back to what is in the HTML.
	const first = untrack(() => value);
</script>

<!-- `type` stays in `rest`: Svelte refuses a changing `type` written next to `bind:value`. -->
<input
	{...rest}
	{...control.props}
	defaultValue={rest.defaultValue ?? first}
	class={[styles.input, className]}
	bind:value
/>
