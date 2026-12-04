/** The ISO date `offset` days from `iso`, counted in UTC so no timezone shifts it. */
export function addDaysIso(iso: string, offset: number): string {
  const [y, m, d] = iso.split('-').map(Number)
  const date = new Date(Date.UTC(y, m - 1, d + offset))
  return date.toISOString().slice(0, 10)
}
