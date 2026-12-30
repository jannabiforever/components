<script lang="ts">
	import { inputGroupControl } from '@jannabiforever/headless-ui/input-group';
	import { Input } from '../input/index.js';
	import type { InputGroupInputProps } from './types.js';

	let { value = $bindable(), ...rest }: InputGroupInputProps = $props();
</script>

<Input {...rest} {...inputGroupControl} bind:value />
