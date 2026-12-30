<script lang="ts">
	import { Button, IconButton, type ButtonSize } from '#lib/button/index.js';
	import {
		ButtonGroup,
		ButtonGroupLabel,
		ButtonGroupSeparator,
		ButtonGroupText
	} from '#lib/button-group/index.js';
	import { Icon } from '#lib/icon/index.js';

	const sizes: ButtonSize[] = ['sm', 'default', 'lg'];
	let menu = $state(false);
</script>

<h1>Button group</h1>

<h2>Sizes</h2>
{#each sizes as size (size)}
	<ButtonGroup label="Size {size}">
		<Button {size} variant="outline">Archive</Button>
		<Button {size} variant="outline">Report</Button>
		<Button {size} variant="outline">Snooze</Button>
		<IconButton {size} variant="outline" label="Add to list"><Icon name="plus" /></IconButton>
	</ButtonGroup>
{/each}

<h2>Vertical</h2>
<ButtonGroup label="Zoom" orientation="vertical">
	<IconButton variant="outline" label="Zoom in"><Icon name="plus" /></IconButton>
	<IconButton variant="outline" label="Zoom out"><Icon name="minus" /></IconButton>
</ButtonGroup>
<ButtonGroup label="Edit" orientation="vertical">
	<Button variant="secondary">Copy</Button>
	<ButtonGroupSeparator />
	<Button variant="secondary">Paste</Button>
</ButtonGroup>

<h2>Separator</h2>
<ButtonGroup label="Clipboard">
	<Button variant="secondary">Copy</Button>
	<ButtonGroupSeparator />
	<Button variant="secondary">Paste</Button>
</ButtonGroup>

<h2>Split button</h2>
<ButtonGroup label="Follow">
	<Button>Follow</Button>
	<ButtonGroupSeparator />
	<IconButton label="More ways to follow" aria-expanded={menu} onpress={() => (menu = !menu)}>
		<Icon name="chevron-down" />
	</IconButton>
	<!-- Stands in for DropdownMenu, which also puts its popover next to the trigger. -->
	{#if menu}
		<div popover="manual" class="menu" {@attach (element) => element.showPopover()}>Mute</div>
	{/if}
</ButtonGroup>

<h2>Text and inputs</h2>
<ButtonGroup label="Address">
	<ButtonGroupLabel for="address">https://</ButtonGroupLabel>
	<input id="address" value="example.com" />
	<Button variant="outline">Go</Button>
</ButtonGroup>
<ButtonGroup label="Quantity">
	<IconButton variant="outline" label="Less"><Icon name="minus" /></IconButton>
	<ButtonGroupText>3 items</ButtonGroupText>
	<IconButton variant="outline" label="More"><Icon name="plus" /></IconButton>
</ButtonGroup>

<h2>Groups in a group</h2>
<ButtonGroup label="Pages">
	<ButtonGroup label="Page number">
		<Button variant="outline">1</Button>
		<Button variant="outline">2</Button>
		<Button variant="outline">3</Button>
	</ButtonGroup>
	<ButtonGroup label="Step">
		<Button variant="outline">Previous</Button>
		<Button variant="outline">Next</Button>
	</ButtonGroup>
</ButtonGroup>

<h2>Right to left</h2>
<div dir="rtl">
	<ButtonGroup label="RTL">
		<Button variant="outline">أرشفة</Button>
		<Button variant="outline">إبلاغ</Button>
	</ButtonGroup>
</div>

<style>
	:global([data-button-group]) {
		margin-block: calc(var(--ui-space) * 2);
	}
	input {
		box-sizing: border-box;
		padding-inline: calc(var(--ui-space) * 3);
		border: 1px solid var(--ui-input);
		border-radius: var(--ui-radius-md);
		background: var(--ui-background);
		color: inherit;
		font: inherit;
		font-size: var(--ui-text-sm);
	}
	input:focus-visible {
		outline: 2px solid var(--ui-ring);
		outline-offset: 2px;
	}
	.menu {
		padding: calc(var(--ui-space) * 2);
		border: 1px solid var(--ui-border);
		border-radius: var(--ui-radius-md);
	}
</style>
