export function normalizeNif(input: string): string {
  return input.trim().toUpperCase();
}

export function isValidNif(input: string): boolean {
  return /^[A-Z0-9]{3,32}$/.test(input);
}

