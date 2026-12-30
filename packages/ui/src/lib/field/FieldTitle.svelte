<script lang="ts">
	import { fieldTitle } from '@jannabiforever/headless-ui/field';
	import type { FieldTitleProps } from './types.js';

	let { children, class: className, ...rest }: FieldTitleProps = $props();
	const title = fieldTitle(() => rest);
</script>

<div {...rest} {...title.props} class={['field-title', className]}>{@render children()}</div>

<style>
	.field-title {
		font-size: var(--ui-text-sm);
		font-weight: 500;
		line-height: 1.375;
	}
</style>
