<script lang="ts">
	import type { TableHeaderProps } from './types.js';

	let { children, class: className, ...rest }: TableHeaderProps = $props();
</script>

<thead {...rest} class={className}>{@render children()}</thead>
