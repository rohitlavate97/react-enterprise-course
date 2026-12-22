/**
 * Exhaustiveness check: call it in the `default` of a switch over a union.
 * If a new member is added and not handled, `value` is no longer `never` and
 * the call stops compiling. At run time (bad data), it throws.
 */
export function assertNever(value: never, message = 'Unexpected value'): never {
  throw new Error(`${message}: ${JSON.stringify(value)}`);
}
