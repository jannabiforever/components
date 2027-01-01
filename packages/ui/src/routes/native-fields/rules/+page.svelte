<!-- For `tests/native-fields-rules.spec.ts`. -->
<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/state';
	import { FileInput, Input, NumberInput } from '#lib/input/index.js';
	import { NativeSelect } from '#lib/native-select/index.js';
	import { Textarea } from '#lib/textarea/index.js';

	// `?late` puts the fields on the page in the browser, not in the server HTML.
	let shown = $state(!page.url.searchParams.has('late'));
	onMount(() => (shown = true));

	const options = [
		{ value: 'first', label: 'First' },
		{ value: 'other', label: 'Other' }
	] as const;
	type Option = (typeof options)[number]['value'];

	const text = $state<Record<string, string | undefined>>({ value: 'first', both: 'first' });
	const area = $state<Record<string, string | undefined>>({ value: 'first', both: 'first' });
	const number = $state<Record<string, number | null | undefined>>({ value: 1, both: 1 });
	const select = $state<Record<string, Option | undefined>>({ value: 'first' });
	let files = $state<FileList | null>();

	const hasDefault = (start: string) => start === 'default' || start === 'both';
	const show = (value: unknown) => (value === undefined ? 'undefined' : JSON.stringify(value));
</script>

<h1>Native fields</h1>
<!-- Not in an `output`: a form reset resets that too, and WebKit then drops the text node that Svelte updates. -->
<form>
	{#if shown}
		{#each ['nothing', 'value', 'default', 'both'] as start (start)}
			<p data-case="Input {start}">
				<Input name="a-{start}" defaultValue={hasDefault(start) ? 'default' : undefined} bind:value={text[start]} />
				<samp>{show(text[start])}</samp>
			</p>
			<p data-case="Textarea {start}">
				<Textarea
					name="b-{start}"
					defaultValue={hasDefault(start) ? 'default' : undefined}
					bind:value={area[start]}
				/>
				<samp>{show(area[start])}</samp>
			</p>
			<p data-case="NumberInput {start}">
				<NumberInput name="c-{start}" defaultValue={hasDefault(start) ? 5 : undefined} bind:value={number[start]} />
				<samp>{show(number[start])}</samp>
			</p>
		{/each}
		{#each ['nothing', 'value'] as start (start)}
			<p data-case="NativeSelect {start}">
				<NativeSelect name="d-{start}" {options} bind:value={select[start]} />
				<samp>{show(select[start])}</samp>
			</p>
		{/each}
		<p data-case="FileInput nothing">
			<FileInput name="e" bind:files />
			<samp>{files ? show([...files].map((file) => file.name)) : show(files)}</samp>
		</p>
	{/if}
	<button type="reset">Reset</button>
</form>
