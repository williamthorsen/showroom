/**
 * Classifies the error that a Better Auth call returned, or what the request threw, by the error's `code`, then by its
 * `status`, and as `failed` when neither is known. A known code wins over a conflicting status.
 */
export function classifyFailure<K extends string>(
  error: unknown,
  byCode: ReadonlyMap<string, K>,
  byStatus: ReadonlyMap<number, K>,
): K | 'failed' {
  if (typeof error !== 'object' || error === null) return 'failed';

  const fromCode = 'code' in error && typeof error.code === 'string' ? byCode.get(error.code) : undefined;
  if (fromCode !== undefined) return fromCode;

  const fromStatus = 'status' in error && typeof error.status === 'number' ? byStatus.get(error.status) : undefined;
  return fromStatus ?? 'failed';
}
