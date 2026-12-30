<script lang="ts">
	import { fieldDescription } from '@jannabiforever/headless-ui/field';
	import type { FieldDescriptionProps } from './types.js';

	let { children, class: className, ...rest }: FieldDescriptionProps = $props();
	const description = fieldDescription(() => rest);
</script>

<p {...rest} {...description.props} class={['field-description', className]}>{@render children()}</p>

<style>
	.field-description {
		margin: 0;
		color: var(--ui-muted-foreground);
		font-size: var(--ui-text-sm);
		line-height: 1.5;
		text-wrap: pretty;
	}
	.field-description :global(a) {
		color: inherit;
		text-underline-offset: 4px;
	}
	.field-description :global(a:hover) {
		color: var(--ui-foreground);
	}
</style>
