<script lang="ts">
	import { untrack } from 'svelte';
	import { inputControl } from '@jannabiforever/headless-ui/field';
	import type { NumberInputProps } from './types.js';
	import styles from './input.module.css';

	let { value = $bindable(), class: className, ...rest }: NumberInputProps = $props();
	const control = inputControl(() => rest);
	// What a form reset goes back to. The browser alone would go back to what is in the HTML.
	const first = untrack(() => value);
</script>

<input
	{...rest}
	{...control.props}
	defaultValue={rest.defaultValue ?? first}
	type="number"
	class={[styles.input, className]}
	bind:value
/>
