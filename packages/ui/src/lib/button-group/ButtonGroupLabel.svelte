<script lang="ts">
	import type { ButtonGroupLabelProps } from './types.js';
	import styles from './text.module.css';

	let { for: target, class: className, children, ...rest }: ButtonGroupLabelProps = $props();
</script>

<label {...rest} for={target} class={[styles.text, className]}>{@render children()}</label>
