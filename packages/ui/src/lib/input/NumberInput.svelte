<script lang="ts">
	import { inputControl } from '@jannabiforever/headless-ui/field';
	import type { NumberInputProps } from './types.js';
	import styles from './input.module.css';

	let { value = $bindable(), class: className, ...rest }: NumberInputProps = $props();
	const control = inputControl(() => rest);
</script>

<input
	{...rest}
	{...control.props}
	type="number"
	class={[styles.input, className]}
	bind:value
/>
