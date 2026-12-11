const monthPattern = new RegExp('^\\d{4}-(0[1-9]|1[0-2])$');

export function isValidMonth(value: unknown): value is string {
  return typeof value === 'string' && monthPattern.test(value);
}
