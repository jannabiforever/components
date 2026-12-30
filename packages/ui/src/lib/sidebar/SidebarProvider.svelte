<!--
@component
Holds the state of one sidebar, and lays it out beside the page. It needs a `DialogProvider` above
it, for the sheet on narrow screens.
-->
<script lang="ts">
	import * as Headless from '@jannabiforever/headless-ui/sidebar';
	import styles from './sidebar.module.css';
	import type { SidebarProviderProps } from './types.js';

	let {
		label,
		role,
		collapse = 'offcanvas',
		shortcut,
		follow = 'close',
		view,
		onstatechange,
		children,
		class: className,
		...rest
	}: SidebarProviderProps = $props();
</script>

<!-- `sidebar.module.css` has the same width. -->
<Headless.Provider
	{label}
	{role}
	{collapse}
	{shortcut}
	{follow}
	{view}
	{onstatechange}
	narrow="width < 48rem"
>
	<div {...rest} class={[styles.layout, className]}>{@render children()}</div>
</Headless.Provider>
