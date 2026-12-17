/** Test helper for the app bundles: every string in a JSON value with its path. */
export function collectStrings(value: unknown, path = '$', out: [string, string][] = []): [string, string][] {
  if (typeof value === 'string') out.push([path, value])
  else if (Array.isArray(value)) value.forEach((v, i) => collectStrings(v, `${path}[${i}]`, out))
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) collectStrings(v, `${path}.${k}`, out)
  return out
}

/** Paths of empty strings and of strings that look like an unresolved translation key. */
export function badStrings(value: unknown, allow: (path: string) => boolean = () => false): string[] {
  return collectStrings(value)
    .filter(([path, text]) => !allow(path) && (text.trim() === '' || /^[a-zA-Z]+(\.[a-zA-Z0-9_]+){2,}$/.test(text)))
    .map(([path, text]) => `${path} = ${JSON.stringify(text)}`)
}
