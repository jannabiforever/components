<script lang="ts">
	import type { HTMLAnchorAttributes } from 'svelte/elements';
	import styles from './navigation-menu.module.css';

	let {
		class: className,
		children,
		...rest
	}: HTMLAnchorAttributes & {
		href: string;
		/** `page` on the link to the page that is shown. */
		'aria-current'?: 'page' | undefined;
	} = $props();
</script>

<!-- Beside the triggers it looks like one of them. In a panel it is a block, for a title and text. -->
<a {...rest} class={[styles.link, className]}>{@render children?.()}</a>
