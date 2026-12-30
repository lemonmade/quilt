const FORMATTER = new Intl.DateTimeFormat('en', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

/** `2025-08-08` → `Aug 8, 2025`, identically on the server and in the browser. */
export function formatDate(date: string) {
  return FORMATTER.format(new Date(`${date}T00:00:00Z`));
}
