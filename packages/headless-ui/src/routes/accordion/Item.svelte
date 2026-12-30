<script lang="ts" generics="Value extends AccordionValue">
	import type { Snippet } from 'svelte';
	import { accordionItem, type AccordionItemOptions, type AccordionValue } from '#lib/accordion/index.js';

	let {
		children,
		...options
	}: AccordionItemOptions<Value> & { children?: Snippet } = $props();

	const id = $props.id();
	const item = accordionItem(id, () => options);
</script>

<svelte:element this={`h${item.headingLevel}`}>
	<button {...item.trigger}>{options.value}</button>
</svelte:element>
<div {...item.panel}>
	<p id="text-{options.value}">Text of {options.value}</p>
	{@render children?.()}
</div>
