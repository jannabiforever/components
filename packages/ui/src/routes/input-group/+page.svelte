<script lang="ts">
	import {
		InputGroup,
		InputGroupAddon,
		InputGroupButton,
		InputGroupIconButton,
		InputGroupInput,
		InputGroupNumberInput,
		InputGroupText,
		InputGroupTextarea,
		inputGroupControl
	} from '#lib/input-group/index.js';
	import { Field, FieldDescription, FieldError, FieldLabel } from '#lib/field/index.js';
	import { Icon } from '#lib/icon/index.js';

	let query = $state('');
	let price = $state<number | null>(null);
	let message = $state('');
	let blurs = $state(0);
	let off = $state(false);
</script>

<h1>Input Group</h1>

<div class="stack">
	<InputGroup data-testid="search">
		<InputGroupAddon><Icon name="search" data-testid="search-icon" /></InputGroupAddon>
		<InputGroupInput
			aria-label="Search"
			placeholder="Search..."
			bind:value={query}
			onblur={() => blurs++}
		/>
		<InputGroupAddon align="inline-end">
			<InputGroupText>{query.length} letters</InputGroupText>
			<InputGroupIconButton label="Clear" onpress={() => (query = '')}>
				<Icon name="x" />
			</InputGroupIconButton>
		</InputGroupAddon>
	</InputGroup>
	<output data-testid="blurs">{blurs}</output>

	<InputGroup data-testid="website">
		<InputGroupAddon press="none"><InputGroupText>https://</InputGroupText></InputGroupAddon>
		<InputGroupInput aria-label="Website" placeholder="example" />
		<InputGroupAddon align="inline-end"><InputGroupText>.com</InputGroupText></InputGroupAddon>
	</InputGroup>

	<Field invalid={price === null ? ['Enter a price.'] : false} required>
		<FieldLabel>Price</FieldLabel>
		<InputGroup data-testid="price">
			<InputGroupAddon><InputGroupText>$</InputGroupText></InputGroupAddon>
			<InputGroupNumberInput min={0} step="any" bind:value={price} />
			<InputGroupAddon align="inline-end"><InputGroupText>USD</InputGroupText></InputGroupAddon>
		</InputGroup>
		<FieldDescription>Without tax.</FieldDescription>
		<FieldError />
	</Field>
	<output data-testid="price-value">{JSON.stringify(price)}</output>

	<InputGroup data-testid="message">
		<!-- Written last to first, to show that `align` decides the place. -->
		<InputGroupAddon align="block-end">
			<InputGroupText>{message.length}/280</InputGroupText>
			<InputGroupButton size="sm" variant="default" class="end">Send</InputGroupButton>
		</InputGroupAddon>
		<InputGroupTextarea aria-label="Message" placeholder="Write a message" bind:value={message} />
		<InputGroupAddon align="block-start"><InputGroupText>To everyone</InputGroupText></InputGroupAddon>
	</InputGroup>

	<label><input type="checkbox" bind:checked={off} /> Disable the next one</label>
	<InputGroup data-testid="link">
		<InputGroupAddon><Icon name="check" /></InputGroupAddon>
		<InputGroupInput aria-label="Link" value="https://example.com" disabled={off} />
		<InputGroupAddon align="inline-end">
			<InputGroupButton variant="secondary" size="sm">Copy</InputGroupButton>
		</InputGroupAddon>
	</InputGroup>

	<InputGroup data-testid="custom">
		<InputGroupAddon><InputGroupText>To</InputGroupText></InputGroupAddon>
		<div {...inputGroupControl} class="custom" role="textbox" aria-label="Custom" tabindex="0" contenteditable></div>
	</InputGroup>

	<div dir="rtl">
		<InputGroup data-testid="rtl">
			<InputGroupAddon><Icon name="search" /></InputGroupAddon>
			<InputGroupInput aria-label="بحث" placeholder="بحث" />
			<InputGroupAddon align="inline-end"><InputGroupButton>بحث</InputGroupButton></InputGroupAddon>
		</InputGroup>
	</div>
</div>

<style>
	.stack {
		display: flex;
		flex-direction: column;
		gap: calc(var(--ui-space) * 4);
		max-inline-size: 24rem;
	}
	.stack :global(.end) {
		margin-inline-start: auto;
	}
	.custom {
		align-content: center;
	}
</style>
