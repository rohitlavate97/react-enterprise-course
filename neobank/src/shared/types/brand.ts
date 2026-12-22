declare const brand: unique symbol;

/**
 * A nominal ("branded") type: structurally a T, but not interchangeable with
 * other brands of T. `AccountId` and `TransactionId` are both strings at run
 * time; the compiler still refuses to pass one where the other is expected.
 * The brand exists only in the type system: no run-time cost.
 */
export type Brand<T, Name extends string> = T & { readonly [brand]: Name };
