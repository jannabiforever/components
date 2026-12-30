<script lang="ts">
	import { IconButton } from '#lib/button/index.js';
	import { useCollapsible, CollapsibleContent, CollapsibleTrigger } from '#lib/collapsible/index.js';
	import { Icon } from '#lib/icon/index.js';

	const id = $props.id();
	const order = useCollapsible(`${id}-order`);
	const filters = useCollapsible(`${id}-filters`, { open: true });
	const locked = useCollapsible(`${id}-locked`, { disabled: true });
</script>

<h1>Collapsible</h1>

<h2>With its own trigger</h2>
<section>
	<CollapsibleTrigger of={filters}>Filters</CollapsibleTrigger>
	<CollapsibleContent of={filters}>
		<div class="fields">
			<input aria-label="Name" placeholder="Name" />
			<input aria-label="City" placeholder="City" />
		</div>
	</CollapsibleContent>
	<CollapsibleTrigger of={locked}>Billing</CollapsibleTrigger>
	<CollapsibleContent of={locked}>Only the owner can see this.</CollapsibleContent>
</section>

<h2>With any button</h2>
<section>
	<div class="row">
		<strong>Order #4189</strong>
		<IconButton {...order.trigger} label="Order details" variant="ghost" size="sm">
			<Icon name="chevrons-up-down" />
		</IconButton>
	</div>
	<div class="line">Status: shipped</div>
	<CollapsibleContent of={order}>
		<div class="line">Shipping to Seoul</div>
		<div class="line">2 items</div>
	</CollapsibleContent>
</section>

<style>
	section {
		max-width: 22rem;
		font-size: var(--ui-text-sm);
	}
	.fields {
		display: grid;
		gap: calc(var(--ui-space) * 2);
		padding-top: calc(var(--ui-space) * 2);
	}
	input {
		box-sizing: border-box;
		width: 100%;
		height: var(--ui-control-md);
		padding: 0 calc(var(--ui-space) * 3);
		border: 1px solid var(--ui-input);
		border-radius: var(--ui-radius-md);
		background: none;
		color: inherit;
		font: inherit;
	}
	input:focus-visible {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}
	.row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding-inline-start: calc(var(--ui-space) * 3);
	}
	.line {
		margin-top: calc(var(--ui-space) * 2);
		padding: calc(var(--ui-space) * 2) calc(var(--ui-space) * 3);
		border: 1px solid var(--ui-border);
		border-radius: var(--ui-radius-md);
	}
</style>
