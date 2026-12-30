<script lang="ts">
	import { inputGroupControl } from '@jannabiforever/headless-ui/input-group';
	import { Textarea } from '../textarea/index.js';
	import type { InputGroupTextareaProps } from './types.js';

	let { value = $bindable(), ...rest }: InputGroupTextareaProps = $props();
</script>

<Textarea {...rest} {...inputGroupControl} bind:value />
