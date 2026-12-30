<!--
	Takes part in the form for a combobox: it is what gets sent, and the browser checks `required` on
	it and points its message here. What was typed but not chosen is never sent. Not exported.
-->
<script lang="ts">
	let {
		value,
		name,
		form,
		required,
		disabled,
		onfocus,
		onreset
	}: {
		value: readonly (string | number)[];
		name: string | undefined;
		form: string | undefined;
		required: boolean;
		disabled: boolean;
		/** The browser focuses it to show its message. */
		onfocus: () => void;
		onreset: () => void;
	} = $props();

	function followReset(element: HTMLSelectElement) {
		const owner = element.form;
		owner?.addEventListener('reset', onreset);
		return () => owner?.removeEventListener('reset', onreset);
	}
</script>

{#if name !== undefined || required}
	<select
		{name}
		{form}
		{required}
		{disabled}
		multiple
		tabindex="-1"
		aria-hidden="true"
		{onfocus}
		{@attach followReset}
	>
		{#each value as one (one)}<option value={one} selected></option>{/each}
	</select>
{/if}

<style>
	select {
		position: absolute;
		inset: 0;
		z-index: -1;
		width: 100%;
		height: 100%;
		opacity: 0;
		pointer-events: none;
	}
</style>
