<script lang="ts">
	import {
		useMultipleAccordion,
		useSingleAccordion,
		useSingleRequiredAccordion
	} from '#lib/accordion/index.js';
	import Item from './Item.svelte';

	let log: string[] = $state([]);
	const onvaluechange = (value: unknown, cause: string) =>
		log.push(`${JSON.stringify(value) ?? 'nothing'} ${cause}`);

	const one = useSingleAccordion<'one-a' | 'one-b' | 'one-off'>({ headingLevel: 3, onvaluechange });
	const always = useSingleRequiredAccordion<'always-a' | 'always-b'>({
		headingLevel: 3,
		value: 'always-a',
		onvaluechange
	});
	const many = useMultipleAccordion<'many-a' | 'many-b' | 'many-off'>({
		headingLevel: 4,
		value: ['many-off'],
		onvaluechange
	});
</script>

<h1>Accordion</h1>

<h2>useSingleAccordion</h2>
<Item of={one} value="one-a"><input aria-label="Field" /></Item>
<Item of={one} value="one-b" />
<Item of={one} value="one-off" disabled />
<button onclick={() => (one.value = 'one-off')}>Open one-off</button>
<p>
	<a href="#text-one-b">To one-b</a>
	<a href="#text-one-off">To one-off</a>
</p>

<h2>useSingleRequiredAccordion</h2>
<Item of={always} value="always-a" />
<Item of={always} value="always-b" />

<h2>useMultipleAccordion</h2>
<Item of={many} value="many-a" />
<Item of={many} value="many-b" />
<Item of={many} value="many-off" disabled />

<ol>
	{#each log as line, i (i)}<li>{line}</li>{/each}
</ol>
