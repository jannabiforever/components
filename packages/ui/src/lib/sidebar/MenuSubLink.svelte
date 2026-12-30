<!-- Goes in a `MenuItem`, inside a `MenuSub`. -->
<script lang="ts">
	import styles from './sidebar.module.css';
	import type { SidebarMenuSubLinkProps } from './types.js';

	let {
		current = false,
		children,
		class: className,
		...rest
	}: SidebarMenuSubLinkProps = $props();
</script>

<a
	{...rest}
	aria-current={current ? 'page' : undefined}
	class={[styles.row, className]}
	data-size="sm"
>
	{@render children()}
</a>
