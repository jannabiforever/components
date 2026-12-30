<script lang="ts">
	import { inputControl } from '@jannabiforever/headless-ui/field';
	import { inputGroupControl } from '@jannabiforever/headless-ui/input-group';
	import type { InputGroupNumberInputProps } from './types.js';

	let { value = $bindable(), ...rest }: InputGroupNumberInputProps = $props();
	const control = inputControl(() => rest);
</script>

<input {...rest} {...control.props} {...inputGroupControl} type="number" bind:value />
