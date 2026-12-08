/** Reads a text field of the form, treating a missing or file value as empty. */
export function readField(data: FormData, name: string): string {
  const value = data.get(name);
  return typeof value === 'string' ? value : '';
}
