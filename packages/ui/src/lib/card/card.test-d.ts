import type { CardProps, CardTitleProps } from './index.js';

declare const children: CardTitleProps['children'];

({ level: 3, children }) satisfies CardTitleProps;
({ level: 'none', children }) satisfies CardTitleProps;
// @ts-expect-error the app must state the level
({ children }) satisfies CardTitleProps;
// @ts-expect-error there is no h7
({ level: 7, children }) satisfies CardTitleProps;
// @ts-expect-error not a size
({ size: 'lg', children }) satisfies CardProps;
