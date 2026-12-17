/** A calendar date as chosen in the date picker. */
export interface CalendarDate {
  /** Day of the month, 1 to 31. */
  day: number;
  /** Month number, 1 (January) to 12 (December). */
  month: number;
  year: number;
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

/**
 * Convert a month number to its English name, as used by the date picker's month dropdown.
 * @param month - Month number from 1 (January) to 12 (December), e.g. 5
 * @returns The month name, e.g. 'May'
 * @throws Error if the month is outside 1-12
 */
export function getMonthName(month: number): string {
  const name = MONTH_NAMES[month - 1];
  if (!name) throw new Error(`Invalid month: ${month}`);
  return name;
}

/**
 * Format a date the way the result dialog prints "Date of Birth": two-digit day, month name, a comma and the year, with no space after the comma.
 * @param date - The date to format, e.g. { day: 5, month: 1, year: 1990 }
 * @returns The formatted date, e.g. '05 January,1990'
 */
export function formatDateForResultDialog({ day, month, year }: CalendarDate): string {
  return `${String(day).padStart(2, '0')} ${getMonthName(month)},${year}`;
}
