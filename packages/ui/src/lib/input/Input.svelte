<script lang="ts">
	import { inputControl } from '@jannabiforever/headless-ui/field';
	import type { InputProps } from './types.js';
	import styles from './input.module.css';

	let { value = $bindable(), class: className, ...rest }: InputProps = $props();
	const control = inputControl(() => rest);
</script>

<!-- `type` stays in `rest`: Svelte refuses a changing `type` written next to `bind:value`. -->
<input {...rest} {...control.props} class={[styles.input, className]} bind:value />
