// Written by tests/rules.spec.ts from what `nextScene` returns. Run `pnpm rules` instead of editing.
// `pnpm run check` then fails if the type `After` says anything else.
import type { After, At } from './layer-model.js';

type Equal<A, B> =
	(<T>() => T extends A ? 1 : 2) extends <T>() => T extends B ? 1 : 2 ? true : false;
const expectSame = <A, B>(..._: Equal<A, B> extends true ? [] : [B, A]): void => {};
type Mixed = {'dialog':{'dialog':'stop','popover':'stop'},'popover':{'dialog':'stop','popover':'continue'}};

// page*
expectSame<After<At<readonly [], 'page', readonly []>, 'open:dialog'>, At<readonly [], 'dialog', readonly []>>();
expectSame<After<At<readonly [], 'page', readonly []>, 'open:popover'>, At<readonly [], 'page', readonly ['popover']>>();
expectSame<After<At<readonly [], 'page', readonly []>, 'close'>, At<readonly [], 'page', readonly []>>();
expectSame<After<At<readonly [], 'page', readonly []>, 'escape'>, At<readonly [], 'page', readonly []>>();
expectSame<After<At<readonly [], 'page', readonly []>, 'outside'>, At<readonly [], 'page', readonly []>>();
expectSame<After<At<readonly [], 'page', readonly []>, 'focus:up'>, At<readonly [], 'page', readonly []>>();
expectSame<After<At<readonly [], 'page', readonly []>, 'focus:down'>, At<readonly [], 'page', readonly []>>();
expectSame<After<At<readonly [], 'page', readonly []>, 'escape', Mixed>, At<readonly [], 'page', readonly []>>();
// page > dialog*
expectSame<After<At<readonly [], 'dialog', readonly []>, 'open:dialog'>, At<readonly ['dialog'], 'dialog', readonly []>>();
expectSame<After<At<readonly [], 'dialog', readonly []>, 'open:popover'>, At<readonly [], 'dialog', readonly ['popover']>>();
expectSame<After<At<readonly [], 'dialog', readonly []>, 'close'>, At<readonly [], 'page', readonly []>>();
expectSame<After<At<readonly [], 'dialog', readonly []>, 'escape'>, At<readonly [], 'page', readonly []>>();
expectSame<After<At<readonly [], 'dialog', readonly []>, 'outside'>, At<readonly [], 'dialog', readonly []>>();
expectSame<After<At<readonly [], 'dialog', readonly []>, 'focus:up'>, At<readonly [], 'dialog', readonly []>>();
expectSame<After<At<readonly [], 'dialog', readonly []>, 'focus:down'>, At<readonly [], 'dialog', readonly []>>();
expectSame<After<At<readonly [], 'dialog', readonly []>, 'escape', Mixed>, At<readonly [], 'page', readonly []>>();
// page > popover*
expectSame<After<At<readonly [], 'popover', readonly []>, 'open:dialog'>, At<readonly ['popover'], 'dialog', readonly []>>();
expectSame<After<At<readonly [], 'popover', readonly []>, 'open:popover'>, At<readonly [], 'popover', readonly ['popover']>>();
expectSame<After<At<readonly [], 'popover', readonly []>, 'close'>, At<readonly [], 'page', readonly []>>();
expectSame<After<At<readonly [], 'popover', readonly []>, 'escape'>, At<readonly [], 'page', readonly []>>();
expectSame<After<At<readonly [], 'popover', readonly []>, 'outside'>, At<readonly [], 'page', readonly []>>();
expectSame<After<At<readonly [], 'popover', readonly []>, 'focus:up'>, At<readonly [], 'popover', readonly []>>();
expectSame<After<At<readonly [], 'popover', readonly []>, 'focus:down'>, At<readonly [], 'page', readonly ['popover']>>();
expectSame<After<At<readonly [], 'popover', readonly []>, 'escape', Mixed>, At<readonly [], 'page', readonly []>>();
// page* > popover
expectSame<After<At<readonly [], 'page', readonly ['popover']>, 'open:dialog'>, At<readonly [], 'dialog', readonly []>>();
expectSame<After<At<readonly [], 'page', readonly ['popover']>, 'open:popover'>, At<readonly [], 'page', readonly ['popover']>>();
expectSame<After<At<readonly [], 'page', readonly ['popover']>, 'close'>, At<readonly [], 'page', readonly []>>();
expectSame<After<At<readonly [], 'page', readonly ['popover']>, 'escape'>, At<readonly [], 'page', readonly []>>();
expectSame<After<At<readonly [], 'page', readonly ['popover']>, 'outside'>, At<readonly [], 'page', readonly []>>();
expectSame<After<At<readonly [], 'page', readonly ['popover']>, 'focus:up'>, At<readonly [], 'popover', readonly []>>();
expectSame<After<At<readonly [], 'page', readonly ['popover']>, 'focus:down'>, At<readonly [], 'page', readonly ['popover']>>();
expectSame<After<At<readonly [], 'page', readonly ['popover']>, 'escape', Mixed>, At<readonly [], 'page', readonly []>>();
// page > dialog > dialog*
expectSame<After<At<readonly ['dialog'], 'dialog', readonly []>, 'open:dialog'>, At<readonly ['dialog','dialog'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['dialog'], 'dialog', readonly []>, 'open:popover'>, At<readonly ['dialog'], 'dialog', readonly ['popover']>>();
expectSame<After<At<readonly ['dialog'], 'dialog', readonly []>, 'close'>, At<readonly [], 'dialog', readonly []>>();
expectSame<After<At<readonly ['dialog'], 'dialog', readonly []>, 'escape'>, At<readonly [], 'dialog', readonly []>>();
expectSame<After<At<readonly ['dialog'], 'dialog', readonly []>, 'outside'>, At<readonly ['dialog'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['dialog'], 'dialog', readonly []>, 'focus:up'>, At<readonly ['dialog'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['dialog'], 'dialog', readonly []>, 'focus:down'>, At<readonly ['dialog'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['dialog'], 'dialog', readonly []>, 'escape', Mixed>, At<readonly [], 'dialog', readonly []>>();
// page > dialog > popover*
expectSame<After<At<readonly ['dialog'], 'popover', readonly []>, 'open:dialog'>, At<readonly ['dialog','popover'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['dialog'], 'popover', readonly []>, 'open:popover'>, At<readonly ['dialog'], 'popover', readonly ['popover']>>();
expectSame<After<At<readonly ['dialog'], 'popover', readonly []>, 'close'>, At<readonly [], 'dialog', readonly []>>();
expectSame<After<At<readonly ['dialog'], 'popover', readonly []>, 'escape'>, At<readonly [], 'dialog', readonly []>>();
expectSame<After<At<readonly ['dialog'], 'popover', readonly []>, 'outside'>, At<readonly [], 'dialog', readonly []>>();
expectSame<After<At<readonly ['dialog'], 'popover', readonly []>, 'focus:up'>, At<readonly ['dialog'], 'popover', readonly []>>();
expectSame<After<At<readonly ['dialog'], 'popover', readonly []>, 'focus:down'>, At<readonly [], 'dialog', readonly ['popover']>>();
expectSame<After<At<readonly ['dialog'], 'popover', readonly []>, 'escape', Mixed>, At<readonly [], 'dialog', readonly []>>();
// page > dialog* > popover
expectSame<After<At<readonly [], 'dialog', readonly ['popover']>, 'open:dialog'>, At<readonly ['dialog'], 'dialog', readonly []>>();
expectSame<After<At<readonly [], 'dialog', readonly ['popover']>, 'open:popover'>, At<readonly [], 'dialog', readonly ['popover']>>();
expectSame<After<At<readonly [], 'dialog', readonly ['popover']>, 'close'>, At<readonly [], 'dialog', readonly []>>();
expectSame<After<At<readonly [], 'dialog', readonly ['popover']>, 'escape'>, At<readonly [], 'dialog', readonly []>>();
expectSame<After<At<readonly [], 'dialog', readonly ['popover']>, 'outside'>, At<readonly [], 'dialog', readonly []>>();
expectSame<After<At<readonly [], 'dialog', readonly ['popover']>, 'focus:up'>, At<readonly ['dialog'], 'popover', readonly []>>();
expectSame<After<At<readonly [], 'dialog', readonly ['popover']>, 'focus:down'>, At<readonly [], 'dialog', readonly ['popover']>>();
expectSame<After<At<readonly [], 'dialog', readonly ['popover']>, 'escape', Mixed>, At<readonly [], 'dialog', readonly []>>();
// page > popover > dialog*
expectSame<After<At<readonly ['popover'], 'dialog', readonly []>, 'open:dialog'>, At<readonly ['popover','dialog'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['popover'], 'dialog', readonly []>, 'open:popover'>, At<readonly ['popover'], 'dialog', readonly ['popover']>>();
expectSame<After<At<readonly ['popover'], 'dialog', readonly []>, 'close'>, At<readonly [], 'popover', readonly []>>();
expectSame<After<At<readonly ['popover'], 'dialog', readonly []>, 'escape'>, At<readonly [], 'popover', readonly []>>();
expectSame<After<At<readonly ['popover'], 'dialog', readonly []>, 'outside'>, At<readonly ['popover'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['popover'], 'dialog', readonly []>, 'focus:up'>, At<readonly ['popover'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['popover'], 'dialog', readonly []>, 'focus:down'>, At<readonly ['popover'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['popover'], 'dialog', readonly []>, 'escape', Mixed>, At<readonly [], 'popover', readonly []>>();
// page > popover > popover*
expectSame<After<At<readonly ['popover'], 'popover', readonly []>, 'open:dialog'>, At<readonly ['popover','popover'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['popover'], 'popover', readonly []>, 'open:popover'>, At<readonly ['popover'], 'popover', readonly ['popover']>>();
expectSame<After<At<readonly ['popover'], 'popover', readonly []>, 'close'>, At<readonly [], 'popover', readonly []>>();
expectSame<After<At<readonly ['popover'], 'popover', readonly []>, 'escape'>, At<readonly [], 'popover', readonly []>>();
expectSame<After<At<readonly ['popover'], 'popover', readonly []>, 'outside'>, At<readonly [], 'page', readonly []>>();
expectSame<After<At<readonly ['popover'], 'popover', readonly []>, 'focus:up'>, At<readonly ['popover'], 'popover', readonly []>>();
expectSame<After<At<readonly ['popover'], 'popover', readonly []>, 'focus:down'>, At<readonly [], 'popover', readonly ['popover']>>();
expectSame<After<At<readonly ['popover'], 'popover', readonly []>, 'escape', Mixed>, At<readonly [], 'page', readonly []>>();
// page > popover* > popover
expectSame<After<At<readonly [], 'popover', readonly ['popover']>, 'open:dialog'>, At<readonly ['popover'], 'dialog', readonly []>>();
expectSame<After<At<readonly [], 'popover', readonly ['popover']>, 'open:popover'>, At<readonly [], 'popover', readonly ['popover']>>();
expectSame<After<At<readonly [], 'popover', readonly ['popover']>, 'close'>, At<readonly [], 'popover', readonly []>>();
expectSame<After<At<readonly [], 'popover', readonly ['popover']>, 'escape'>, At<readonly [], 'popover', readonly []>>();
expectSame<After<At<readonly [], 'popover', readonly ['popover']>, 'outside'>, At<readonly [], 'page', readonly []>>();
expectSame<After<At<readonly [], 'popover', readonly ['popover']>, 'focus:up'>, At<readonly ['popover'], 'popover', readonly []>>();
expectSame<After<At<readonly [], 'popover', readonly ['popover']>, 'focus:down'>, At<readonly [], 'page', readonly ['popover','popover']>>();
expectSame<After<At<readonly [], 'popover', readonly ['popover']>, 'escape', Mixed>, At<readonly [], 'page', readonly []>>();
// page* > popover > popover
expectSame<After<At<readonly [], 'page', readonly ['popover','popover']>, 'open:dialog'>, At<readonly [], 'dialog', readonly []>>();
expectSame<After<At<readonly [], 'page', readonly ['popover','popover']>, 'open:popover'>, At<readonly [], 'page', readonly ['popover']>>();
expectSame<After<At<readonly [], 'page', readonly ['popover','popover']>, 'close'>, At<readonly [], 'page', readonly ['popover']>>();
expectSame<After<At<readonly [], 'page', readonly ['popover','popover']>, 'escape'>, At<readonly [], 'page', readonly ['popover']>>();
expectSame<After<At<readonly [], 'page', readonly ['popover','popover']>, 'outside'>, At<readonly [], 'page', readonly []>>();
expectSame<After<At<readonly [], 'page', readonly ['popover','popover']>, 'focus:up'>, At<readonly [], 'popover', readonly ['popover']>>();
expectSame<After<At<readonly [], 'page', readonly ['popover','popover']>, 'focus:down'>, At<readonly [], 'page', readonly ['popover','popover']>>();
expectSame<After<At<readonly [], 'page', readonly ['popover','popover']>, 'escape', Mixed>, At<readonly [], 'page', readonly []>>();
// page > dialog > dialog > dialog*
expectSame<After<At<readonly ['dialog','dialog'], 'dialog', readonly []>, 'open:dialog'>, At<readonly ['dialog','dialog','dialog'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['dialog','dialog'], 'dialog', readonly []>, 'open:popover'>, At<readonly ['dialog','dialog'], 'dialog', readonly ['popover']>>();
expectSame<After<At<readonly ['dialog','dialog'], 'dialog', readonly []>, 'close'>, At<readonly ['dialog'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['dialog','dialog'], 'dialog', readonly []>, 'escape'>, At<readonly ['dialog'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['dialog','dialog'], 'dialog', readonly []>, 'outside'>, At<readonly ['dialog','dialog'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['dialog','dialog'], 'dialog', readonly []>, 'focus:up'>, At<readonly ['dialog','dialog'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['dialog','dialog'], 'dialog', readonly []>, 'focus:down'>, At<readonly ['dialog','dialog'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['dialog','dialog'], 'dialog', readonly []>, 'escape', Mixed>, At<readonly ['dialog'], 'dialog', readonly []>>();
// page > dialog > dialog > popover*
expectSame<After<At<readonly ['dialog','dialog'], 'popover', readonly []>, 'open:dialog'>, At<readonly ['dialog','dialog','popover'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['dialog','dialog'], 'popover', readonly []>, 'open:popover'>, At<readonly ['dialog','dialog'], 'popover', readonly ['popover']>>();
expectSame<After<At<readonly ['dialog','dialog'], 'popover', readonly []>, 'close'>, At<readonly ['dialog'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['dialog','dialog'], 'popover', readonly []>, 'escape'>, At<readonly ['dialog'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['dialog','dialog'], 'popover', readonly []>, 'outside'>, At<readonly ['dialog'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['dialog','dialog'], 'popover', readonly []>, 'focus:up'>, At<readonly ['dialog','dialog'], 'popover', readonly []>>();
expectSame<After<At<readonly ['dialog','dialog'], 'popover', readonly []>, 'focus:down'>, At<readonly ['dialog'], 'dialog', readonly ['popover']>>();
expectSame<After<At<readonly ['dialog','dialog'], 'popover', readonly []>, 'escape', Mixed>, At<readonly ['dialog'], 'dialog', readonly []>>();
// page > dialog > dialog* > popover
expectSame<After<At<readonly ['dialog'], 'dialog', readonly ['popover']>, 'open:dialog'>, At<readonly ['dialog','dialog'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['dialog'], 'dialog', readonly ['popover']>, 'open:popover'>, At<readonly ['dialog'], 'dialog', readonly ['popover']>>();
expectSame<After<At<readonly ['dialog'], 'dialog', readonly ['popover']>, 'close'>, At<readonly ['dialog'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['dialog'], 'dialog', readonly ['popover']>, 'escape'>, At<readonly ['dialog'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['dialog'], 'dialog', readonly ['popover']>, 'outside'>, At<readonly ['dialog'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['dialog'], 'dialog', readonly ['popover']>, 'focus:up'>, At<readonly ['dialog','dialog'], 'popover', readonly []>>();
expectSame<After<At<readonly ['dialog'], 'dialog', readonly ['popover']>, 'focus:down'>, At<readonly ['dialog'], 'dialog', readonly ['popover']>>();
expectSame<After<At<readonly ['dialog'], 'dialog', readonly ['popover']>, 'escape', Mixed>, At<readonly ['dialog'], 'dialog', readonly []>>();
// page > dialog > popover > dialog*
expectSame<After<At<readonly ['dialog','popover'], 'dialog', readonly []>, 'open:dialog'>, At<readonly ['dialog','popover','dialog'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['dialog','popover'], 'dialog', readonly []>, 'open:popover'>, At<readonly ['dialog','popover'], 'dialog', readonly ['popover']>>();
expectSame<After<At<readonly ['dialog','popover'], 'dialog', readonly []>, 'close'>, At<readonly ['dialog'], 'popover', readonly []>>();
expectSame<After<At<readonly ['dialog','popover'], 'dialog', readonly []>, 'escape'>, At<readonly ['dialog'], 'popover', readonly []>>();
expectSame<After<At<readonly ['dialog','popover'], 'dialog', readonly []>, 'outside'>, At<readonly ['dialog','popover'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['dialog','popover'], 'dialog', readonly []>, 'focus:up'>, At<readonly ['dialog','popover'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['dialog','popover'], 'dialog', readonly []>, 'focus:down'>, At<readonly ['dialog','popover'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['dialog','popover'], 'dialog', readonly []>, 'escape', Mixed>, At<readonly ['dialog'], 'popover', readonly []>>();
// page > dialog > popover > popover*
expectSame<After<At<readonly ['dialog','popover'], 'popover', readonly []>, 'open:dialog'>, At<readonly ['dialog','popover','popover'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['dialog','popover'], 'popover', readonly []>, 'open:popover'>, At<readonly ['dialog','popover'], 'popover', readonly ['popover']>>();
expectSame<After<At<readonly ['dialog','popover'], 'popover', readonly []>, 'close'>, At<readonly ['dialog'], 'popover', readonly []>>();
expectSame<After<At<readonly ['dialog','popover'], 'popover', readonly []>, 'escape'>, At<readonly ['dialog'], 'popover', readonly []>>();
expectSame<After<At<readonly ['dialog','popover'], 'popover', readonly []>, 'outside'>, At<readonly [], 'dialog', readonly []>>();
expectSame<After<At<readonly ['dialog','popover'], 'popover', readonly []>, 'focus:up'>, At<readonly ['dialog','popover'], 'popover', readonly []>>();
expectSame<After<At<readonly ['dialog','popover'], 'popover', readonly []>, 'focus:down'>, At<readonly ['dialog'], 'popover', readonly ['popover']>>();
expectSame<After<At<readonly ['dialog','popover'], 'popover', readonly []>, 'escape', Mixed>, At<readonly [], 'dialog', readonly []>>();
// page > dialog > popover* > popover
expectSame<After<At<readonly ['dialog'], 'popover', readonly ['popover']>, 'open:dialog'>, At<readonly ['dialog','popover'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['dialog'], 'popover', readonly ['popover']>, 'open:popover'>, At<readonly ['dialog'], 'popover', readonly ['popover']>>();
expectSame<After<At<readonly ['dialog'], 'popover', readonly ['popover']>, 'close'>, At<readonly ['dialog'], 'popover', readonly []>>();
expectSame<After<At<readonly ['dialog'], 'popover', readonly ['popover']>, 'escape'>, At<readonly ['dialog'], 'popover', readonly []>>();
expectSame<After<At<readonly ['dialog'], 'popover', readonly ['popover']>, 'outside'>, At<readonly [], 'dialog', readonly []>>();
expectSame<After<At<readonly ['dialog'], 'popover', readonly ['popover']>, 'focus:up'>, At<readonly ['dialog','popover'], 'popover', readonly []>>();
expectSame<After<At<readonly ['dialog'], 'popover', readonly ['popover']>, 'focus:down'>, At<readonly [], 'dialog', readonly ['popover','popover']>>();
expectSame<After<At<readonly ['dialog'], 'popover', readonly ['popover']>, 'escape', Mixed>, At<readonly [], 'dialog', readonly []>>();
// page > dialog* > popover > popover
expectSame<After<At<readonly [], 'dialog', readonly ['popover','popover']>, 'open:dialog'>, At<readonly ['dialog'], 'dialog', readonly []>>();
expectSame<After<At<readonly [], 'dialog', readonly ['popover','popover']>, 'open:popover'>, At<readonly [], 'dialog', readonly ['popover']>>();
expectSame<After<At<readonly [], 'dialog', readonly ['popover','popover']>, 'close'>, At<readonly [], 'dialog', readonly ['popover']>>();
expectSame<After<At<readonly [], 'dialog', readonly ['popover','popover']>, 'escape'>, At<readonly [], 'dialog', readonly ['popover']>>();
expectSame<After<At<readonly [], 'dialog', readonly ['popover','popover']>, 'outside'>, At<readonly [], 'dialog', readonly []>>();
expectSame<After<At<readonly [], 'dialog', readonly ['popover','popover']>, 'focus:up'>, At<readonly ['dialog'], 'popover', readonly ['popover']>>();
expectSame<After<At<readonly [], 'dialog', readonly ['popover','popover']>, 'focus:down'>, At<readonly [], 'dialog', readonly ['popover','popover']>>();
expectSame<After<At<readonly [], 'dialog', readonly ['popover','popover']>, 'escape', Mixed>, At<readonly [], 'dialog', readonly []>>();
// page > popover > dialog > dialog*
expectSame<After<At<readonly ['popover','dialog'], 'dialog', readonly []>, 'open:dialog'>, At<readonly ['popover','dialog','dialog'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['popover','dialog'], 'dialog', readonly []>, 'open:popover'>, At<readonly ['popover','dialog'], 'dialog', readonly ['popover']>>();
expectSame<After<At<readonly ['popover','dialog'], 'dialog', readonly []>, 'close'>, At<readonly ['popover'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['popover','dialog'], 'dialog', readonly []>, 'escape'>, At<readonly ['popover'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['popover','dialog'], 'dialog', readonly []>, 'outside'>, At<readonly ['popover','dialog'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['popover','dialog'], 'dialog', readonly []>, 'focus:up'>, At<readonly ['popover','dialog'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['popover','dialog'], 'dialog', readonly []>, 'focus:down'>, At<readonly ['popover','dialog'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['popover','dialog'], 'dialog', readonly []>, 'escape', Mixed>, At<readonly ['popover'], 'dialog', readonly []>>();
// page > popover > dialog > popover*
expectSame<After<At<readonly ['popover','dialog'], 'popover', readonly []>, 'open:dialog'>, At<readonly ['popover','dialog','popover'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['popover','dialog'], 'popover', readonly []>, 'open:popover'>, At<readonly ['popover','dialog'], 'popover', readonly ['popover']>>();
expectSame<After<At<readonly ['popover','dialog'], 'popover', readonly []>, 'close'>, At<readonly ['popover'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['popover','dialog'], 'popover', readonly []>, 'escape'>, At<readonly ['popover'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['popover','dialog'], 'popover', readonly []>, 'outside'>, At<readonly ['popover'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['popover','dialog'], 'popover', readonly []>, 'focus:up'>, At<readonly ['popover','dialog'], 'popover', readonly []>>();
expectSame<After<At<readonly ['popover','dialog'], 'popover', readonly []>, 'focus:down'>, At<readonly ['popover'], 'dialog', readonly ['popover']>>();
expectSame<After<At<readonly ['popover','dialog'], 'popover', readonly []>, 'escape', Mixed>, At<readonly ['popover'], 'dialog', readonly []>>();
// page > popover > dialog* > popover
expectSame<After<At<readonly ['popover'], 'dialog', readonly ['popover']>, 'open:dialog'>, At<readonly ['popover','dialog'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['popover'], 'dialog', readonly ['popover']>, 'open:popover'>, At<readonly ['popover'], 'dialog', readonly ['popover']>>();
expectSame<After<At<readonly ['popover'], 'dialog', readonly ['popover']>, 'close'>, At<readonly ['popover'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['popover'], 'dialog', readonly ['popover']>, 'escape'>, At<readonly ['popover'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['popover'], 'dialog', readonly ['popover']>, 'outside'>, At<readonly ['popover'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['popover'], 'dialog', readonly ['popover']>, 'focus:up'>, At<readonly ['popover','dialog'], 'popover', readonly []>>();
expectSame<After<At<readonly ['popover'], 'dialog', readonly ['popover']>, 'focus:down'>, At<readonly ['popover'], 'dialog', readonly ['popover']>>();
expectSame<After<At<readonly ['popover'], 'dialog', readonly ['popover']>, 'escape', Mixed>, At<readonly ['popover'], 'dialog', readonly []>>();
// page > popover > popover > dialog*
expectSame<After<At<readonly ['popover','popover'], 'dialog', readonly []>, 'open:dialog'>, At<readonly ['popover','popover','dialog'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['popover','popover'], 'dialog', readonly []>, 'open:popover'>, At<readonly ['popover','popover'], 'dialog', readonly ['popover']>>();
expectSame<After<At<readonly ['popover','popover'], 'dialog', readonly []>, 'close'>, At<readonly ['popover'], 'popover', readonly []>>();
expectSame<After<At<readonly ['popover','popover'], 'dialog', readonly []>, 'escape'>, At<readonly ['popover'], 'popover', readonly []>>();
expectSame<After<At<readonly ['popover','popover'], 'dialog', readonly []>, 'outside'>, At<readonly ['popover','popover'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['popover','popover'], 'dialog', readonly []>, 'focus:up'>, At<readonly ['popover','popover'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['popover','popover'], 'dialog', readonly []>, 'focus:down'>, At<readonly ['popover','popover'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['popover','popover'], 'dialog', readonly []>, 'escape', Mixed>, At<readonly ['popover'], 'popover', readonly []>>();
// page > popover > popover > popover*
expectSame<After<At<readonly ['popover','popover'], 'popover', readonly []>, 'open:dialog'>, At<readonly ['popover','popover','popover'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['popover','popover'], 'popover', readonly []>, 'open:popover'>, At<readonly ['popover','popover'], 'popover', readonly ['popover']>>();
expectSame<After<At<readonly ['popover','popover'], 'popover', readonly []>, 'close'>, At<readonly ['popover'], 'popover', readonly []>>();
expectSame<After<At<readonly ['popover','popover'], 'popover', readonly []>, 'escape'>, At<readonly ['popover'], 'popover', readonly []>>();
expectSame<After<At<readonly ['popover','popover'], 'popover', readonly []>, 'outside'>, At<readonly [], 'page', readonly []>>();
expectSame<After<At<readonly ['popover','popover'], 'popover', readonly []>, 'focus:up'>, At<readonly ['popover','popover'], 'popover', readonly []>>();
expectSame<After<At<readonly ['popover','popover'], 'popover', readonly []>, 'focus:down'>, At<readonly ['popover'], 'popover', readonly ['popover']>>();
expectSame<After<At<readonly ['popover','popover'], 'popover', readonly []>, 'escape', Mixed>, At<readonly [], 'page', readonly []>>();
// page > popover > popover* > popover
expectSame<After<At<readonly ['popover'], 'popover', readonly ['popover']>, 'open:dialog'>, At<readonly ['popover','popover'], 'dialog', readonly []>>();
expectSame<After<At<readonly ['popover'], 'popover', readonly ['popover']>, 'open:popover'>, At<readonly ['popover'], 'popover', readonly ['popover']>>();
expectSame<After<At<readonly ['popover'], 'popover', readonly ['popover']>, 'close'>, At<readonly ['popover'], 'popover', readonly []>>();
expectSame<After<At<readonly ['popover'], 'popover', readonly ['popover']>, 'escape'>, At<readonly ['popover'], 'popover', readonly []>>();
expectSame<After<At<readonly ['popover'], 'popover', readonly ['popover']>, 'outside'>, At<readonly [], 'page', readonly []>>();
expectSame<After<At<readonly ['popover'], 'popover', readonly ['popover']>, 'focus:up'>, At<readonly ['popover','popover'], 'popover', readonly []>>();
expectSame<After<At<readonly ['popover'], 'popover', readonly ['popover']>, 'focus:down'>, At<readonly [], 'popover', readonly ['popover','popover']>>();
expectSame<After<At<readonly ['popover'], 'popover', readonly ['popover']>, 'escape', Mixed>, At<readonly [], 'page', readonly []>>();
// page > popover* > popover > popover
expectSame<After<At<readonly [], 'popover', readonly ['popover','popover']>, 'open:dialog'>, At<readonly ['popover'], 'dialog', readonly []>>();
expectSame<After<At<readonly [], 'popover', readonly ['popover','popover']>, 'open:popover'>, At<readonly [], 'popover', readonly ['popover']>>();
expectSame<After<At<readonly [], 'popover', readonly ['popover','popover']>, 'close'>, At<readonly [], 'popover', readonly ['popover']>>();
expectSame<After<At<readonly [], 'popover', readonly ['popover','popover']>, 'escape'>, At<readonly [], 'popover', readonly ['popover']>>();
expectSame<After<At<readonly [], 'popover', readonly ['popover','popover']>, 'outside'>, At<readonly [], 'page', readonly []>>();
expectSame<After<At<readonly [], 'popover', readonly ['popover','popover']>, 'focus:up'>, At<readonly ['popover'], 'popover', readonly ['popover']>>();
expectSame<After<At<readonly [], 'popover', readonly ['popover','popover']>, 'focus:down'>, At<readonly [], 'page', readonly ['popover','popover','popover']>>();
expectSame<After<At<readonly [], 'popover', readonly ['popover','popover']>, 'escape', Mixed>, At<readonly [], 'page', readonly []>>();
// page* > popover > popover > popover
expectSame<After<At<readonly [], 'page', readonly ['popover','popover','popover']>, 'open:dialog'>, At<readonly [], 'dialog', readonly []>>();
expectSame<After<At<readonly [], 'page', readonly ['popover','popover','popover']>, 'open:popover'>, At<readonly [], 'page', readonly ['popover']>>();
expectSame<After<At<readonly [], 'page', readonly ['popover','popover','popover']>, 'close'>, At<readonly [], 'page', readonly ['popover','popover']>>();
expectSame<After<At<readonly [], 'page', readonly ['popover','popover','popover']>, 'escape'>, At<readonly [], 'page', readonly ['popover','popover']>>();
expectSame<After<At<readonly [], 'page', readonly ['popover','popover','popover']>, 'outside'>, At<readonly [], 'page', readonly []>>();
expectSame<After<At<readonly [], 'page', readonly ['popover','popover','popover']>, 'focus:up'>, At<readonly [], 'popover', readonly ['popover','popover']>>();
expectSame<After<At<readonly [], 'page', readonly ['popover','popover','popover']>, 'focus:down'>, At<readonly [], 'page', readonly ['popover','popover','popover']>>();
expectSame<After<At<readonly [], 'page', readonly ['popover','popover','popover']>, 'escape', Mixed>, At<readonly [], 'page', readonly []>>();
