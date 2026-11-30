export function joinA11y(parts: (string | false | null | undefined)[]): string {
  return parts.filter(Boolean).join(", ");
}
