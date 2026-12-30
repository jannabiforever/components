// Type tests. `pnpm check` fails if a wrong use below stops being an error.
import type { AlertDialogProps } from './types.js';

type Data = { name: string };
declare const of: AlertDialogProps<Data>['of'];
const words = { title: 'Delete?', description: 'For good.', cancel: 'Keep', action: 'Delete' };

export const complete: AlertDialogProps<Data> = { of, ...words };

const { description: _, ...undescribed } = words;
// @ts-expect-error a screen reader needs the description
export const noDescription: AlertDialogProps<Data> = { of, ...undescribed };

const { cancel: __, ...noWayBack } = words;
// @ts-expect-error there must be a safe way out
export const noCancel: AlertDialogProps<Data> = { of, ...noWayBack };

// @ts-expect-error not a variant
export const variant: AlertDialogProps<Data> = { of, ...words, actionVariant: 'danger' };
