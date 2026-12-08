/**
 * Awaits a Better Auth call and resolves to the kind of failure, or to `undefined` when the call succeeds. A request
 * that rejects is classified like a returned error.
 */
export async function settleRequest<K extends string>(
  request: () => Promise<{ error: unknown }>,
  classify: (error: unknown) => K,
): Promise<K | undefined> {
  try {
    const { error } = await request();
    return error === null ? undefined : classify(error);
  } catch (error) {
    return classify(error);
  }
}
