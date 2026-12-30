<script lang="ts">
	import styles from './sidebar.module.css';
	import type { SidebarMenuLinkProps } from './types.js';

	let {
		current = false,
		size = 'default',
		variant = 'default',
		children,
		class: className,
		...rest
	}: SidebarMenuLinkProps = $props();
</script>

<a
	{...rest}
	aria-current={current ? 'page' : undefined}
	class={[styles.row, className]}
	data-size={size}
	data-variant={variant}
>
	{@render children()}
</a>
