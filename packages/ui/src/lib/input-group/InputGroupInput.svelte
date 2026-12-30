<script lang="ts">
	import { inputControl } from '@jannabiforever/headless-ui/field';
	import { inputGroupControl } from '@jannabiforever/headless-ui/input-group';
	import type { InputGroupInputProps } from './types.js';

	let { value = $bindable(), ...rest }: InputGroupInputProps = $props();
	const control = inputControl(() => rest);
</script>

<input {...rest} {...control.props} {...inputGroupControl} bind:value />
