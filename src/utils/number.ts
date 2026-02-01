export function toInt(value: unknown): number | null {
  if (typeof value === "number") {
    return Number.isInteger(value) ? value : Number.isFinite(value) ? Math.trunc(value) : null;
  }
  if (typeof value === "string") {
    if (!/^[-+]?\d+$/.test(value.trim())) return null;
    const n = Number(value);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

export function parseOptionalIntQuery(
  raw: unknown,
  name: string,
  badRequest: (message: string) => void
): number | undefined {
  if (raw === undefined || raw === null || raw === "") return undefined;
  const n = toInt(raw);
  if (n === null) {
    badRequest(`${name} inválido: deve ser inteiro`);
    return undefined;
  }
  return n;
}
