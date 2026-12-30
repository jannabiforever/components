<script lang="ts">
	import { LinkButton } from '../button/index.js';
	import styles from '../button/button.module.css';
	import PaginationFrame from './PaginationFrame.svelte';
	import type { LinkPaginationProps } from './types.js';

	let { href, ...rest }: LinkPaginationProps = $props();
</script>

<PaginationFrame {...rest}>
	{#snippet number(to, attributes)}
		<LinkButton
			{...attributes}
			variant={attributes['aria-current'] ? 'outline' : 'ghost'}
			href={href(to)}
		>
			{to}
		</LinkButton>
	{/snippet}
	{#snippet step(to, label, content)}
		<!-- Not a LinkButton, which always goes somewhere. The role and tabindex are what a link loses
		     without its href. -->
		<a
			class={[styles.button, 'ui-pagination-step']}
			data-variant="ghost"
			data-size="default"
			aria-label={label}
			href={to === undefined ? undefined : href(to)}
			role={to === undefined ? 'link' : undefined}
			tabindex="0"
			aria-disabled={to === undefined ? true : undefined}
		>
			{@render content()}
		</a>
	{/snippet}
</PaginationFrame>
