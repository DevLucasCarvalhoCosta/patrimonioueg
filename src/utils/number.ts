/**
 * Converts a value to a safe integer. Returns null when invalid (NaN, Infinity, non-numeric string).
 */
export function toInt(value: unknown): number | null {
  if (typeof value === 'number') {
    return Number.isInteger(value) ? value : (Number.isFinite(value) ? Math.trunc(value) : null);
  }
  if (typeof value === 'string') {
    if (!/^[-+]?\d+$/.test(value.trim())) return null;
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

/**
 * Parses an optional query param to int. Returns undefined when absent, 400 JSON when invalid.
 * The responder function must be provided to emit 400 and short-circuit.
 */
export function parseOptionalIntQuery(
  raw: unknown,
  name: string,
  badRequest: (message: string) => void
): number | undefined {
  if (raw === undefined || raw === null || raw === '') return undefined;
  const n = toInt(raw);
  if (n === null) {
    badRequest(`${name} inválido: deve ser inteiro`);
    // unreachable, since badRequest should end the response; return undefined for type flow
    return undefined;
  }
  return n;
}
