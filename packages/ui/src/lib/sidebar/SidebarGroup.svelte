<script lang="ts">
	import styles from './sidebar.module.css';
	import type { SidebarGroupProps } from './types.js';

	let { label, action, children, class: className, ...rest }: SidebarGroupProps = $props();
	const id = $props.id();
</script>

<div
	{...rest}
	role={label === undefined ? undefined : 'group'}
	aria-labelledby={label === undefined ? undefined : id}
	class={[styles.group, className]}
>
	{#if label !== undefined}<div {id} class={styles.label}>{label}</div>{/if}
	{@render action?.()}
	{@render children()}
</div>
