<script lang="ts">
	import { inputGroupControl } from '@jannabiforever/headless-ui/input-group';
	import { NumberInput } from '../input/index.js';
	import type { InputGroupNumberInputProps } from './types.js';

	let { value = $bindable(), ...rest }: InputGroupNumberInputProps = $props();
</script>

<NumberInput {...rest} {...inputGroupControl} bind:value />
