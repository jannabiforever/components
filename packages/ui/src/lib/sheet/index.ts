export {
	DialogClose as SheetClose,
	DialogDescription as SheetDescription,
	DialogProvider,
	DialogTitle as SheetTitle,
	useDialog as useSheet,
	type DialogHandle,
	type EscapeRules
} from '../dialog/index.js';
export { DrawerBody as SheetBody, DrawerFooter as SheetFooter } from '../drawer/index.js';
export type { CloseOrStay, Side } from '@jannabiforever/headless-ui/sheet';
export { default as SheetContent } from './SheetContent.svelte';
export { default as SheetHeader } from './SheetHeader.svelte';
export type { SheetContentProps, SheetSectionProps } from './types.js';
