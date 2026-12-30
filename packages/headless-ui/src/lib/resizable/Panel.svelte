<script lang="ts">
	import { getGroup, type GroupPanel } from './group.svelte.js';
	import { panelStyle } from './rules.js';
	import type { PanelLayout, ResizablePanelProps } from './types.js';

	const uid = $props.id();
	let {
		defaultSize,
		size = $bindable(),
		collapsed = $bindable(),
		minSize,
		maxSize,
		belowMin,
		onsizechange,
		onsizecommit,
		id = uid,
		style,
		children,
		...rest
	}: ResizablePanelProps = $props();

	const group = getGroup();
	const layout = $derived<PanelLayout>({
		size: size ?? defaultSize,
		collapsed: belowMin !== 'stop' && Boolean(collapsed)
	});
	const collapsedTo = $derived(
		belowMin !== 'stop' && layout.collapsed ? belowMin.collapseTo : undefined
	);
	const own = $derived(
		panelStyle(group.orientation, { size: layout.size, minSize, maxSize, collapsedTo })
	);

	const panel: GroupPanel = {
		get layout() {
			return layout;
		},
		set layout(next) {
			size = next.size;
			collapsed = next.collapsed;
		},
		get id() {
			return id ?? uid;
		},
		get defaultSize() {
			return defaultSize;
		},
		get minSize() {
			return minSize;
		},
		get maxSize() {
			return maxSize;
		},
		get belowMin() {
			return belowMin;
		},
		get onsizechange() {
			return onsizechange;
		},
		get onsizecommit() {
			return onsizecommit;
		}
	};
</script>

<!-- Nothing in a panel without any size can be seen, so Tab and screen readers skip it too. -->
<div
	{...rest}
	id={id ?? uid}
	data-collapsed={layout.collapsed ? '' : undefined}
	inert={rest.inert || (collapsedTo !== undefined && parseFloat(collapsedTo) === 0)}
	style="{style ? `${style};` : ''} {own}"
	{@attach group.panel(panel)}
>
	{@render children?.()}
</div>
