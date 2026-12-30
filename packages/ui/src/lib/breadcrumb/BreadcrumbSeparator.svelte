<script lang="ts">
	import { Icon } from '../icon/index.js';
	import type { BreadcrumbSeparatorProps } from './types.js';

	let { children, class: className, ...rest }: BreadcrumbSeparatorProps = $props();
</script>

<li {...rest} class={['separator', className]} aria-hidden="true">
	{#if children}
		{@render children()}
	{:else}
		<span class="chevron"><Icon name="chevron-right" /></span>
	{/if}
</li>

<style>
	.separator,
	.chevron {
		display: inline-flex;
	}
	.chevron:dir(rtl) {
		transform: scaleX(-1);
	}
</style>
