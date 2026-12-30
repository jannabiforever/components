<script lang="ts">
	import { Button } from '../button/index.js';
	import PaginationFrame from './PaginationFrame.svelte';
	import type { PaginationProps } from './types.js';

	let { page, onpagechange, ...rest }: PaginationProps = $props();
</script>

<PaginationFrame {...rest} {page}>
	{#snippet number(to, attributes)}
		<Button
			{...attributes}
			variant={attributes['aria-current'] ? 'outline' : 'ghost'}
			onpress={() => {
				if (to !== page) onpagechange(to);
			}}
		>
			{to}
		</Button>
	{/snippet}
	{#snippet step(to, label, content)}
		<!-- Not `disabled`, which would drop the focus of someone who just pressed it to reach the end. -->
		<Button
			class="ui-pagination-step"
			variant="ghost"
			aria-label={label}
			aria-disabled={to === undefined ? true : undefined}
			onpress={() => {
				if (to !== undefined) onpagechange(to);
			}}
		>
			{@render content()}
		</Button>
	{/snippet}
</PaginationFrame>
