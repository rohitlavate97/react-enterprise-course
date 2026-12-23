import type { enIN } from '@/shared/i18n/locales/en-IN';

/** The shape every language must have: en-IN's keys, with any string values. */
export type Messages = DeepString<typeof enIN>;

type DeepString<T> = { readonly [K in keyof T]: T[K] extends string ? string : DeepString<T[K]> };

export type DeepPartial<T> = {
  readonly [K in keyof T]?: T[K] extends string ? string : DeepPartial<T[K]>;
};
