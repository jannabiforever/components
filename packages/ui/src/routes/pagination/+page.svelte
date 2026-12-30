<script lang="ts">
	import { page as current } from '$app/state';
	import { LinkPagination, Pagination } from '#lib/pagination/index.js';

	let page = $state(1);
	let changes = $state(0);
	let pageCount = $state(10);
	const linked = $derived(Number(current.url.searchParams.get('page') ?? 1));
</script>

<h1>Pagination</h1>

<h2>Buttons</h2>
<Pagination
	label="Orders"
	{page}
	{pageCount}
	onpagechange={(next) => {
		page = next;
		changes++;
	}}
/>
<p>
	<label>Page <input type="number" bind:value={page} /></label>
	<label>of <input type="number" min="0" bind:value={pageCount} /></label>
	<output>{changes} changes</output>
</p>

<h2>Links</h2>
<div data-sveltekit-reset="false">
	<LinkPagination label="Articles" page={linked} pageCount={20} href={(page) => `?page=${page}`} />
</div>

<h2>Few pages</h2>
<Pagination label="Few" page={2} pageCount={3} onpagechange={() => {}} />

<h2>Right to left</h2>
<div dir="rtl">
	<Pagination
		label="الطلبات"
		page={5}
		pageCount={120}
		previousLabel="السابق"
		nextLabel="التالي"
		onpagechange={() => {}}
	/>
</div>

<style>
	p {
		display: flex;
		justify-content: center;
		gap: calc(var(--ui-space) * 4);
	}
	input {
		inline-size: 5rem;
	}
</style>
