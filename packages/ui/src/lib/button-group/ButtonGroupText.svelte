<script lang="ts">
	import type { ButtonGroupTextProps } from './types.js';
	import styles from './text.module.css';

	let { class: className, children, ...rest }: ButtonGroupTextProps = $props();
</script>

<span {...rest} class={[styles.text, className]}>{@render children()}</span>
