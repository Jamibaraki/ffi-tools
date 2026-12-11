export function datesOverlap(
  startDate: number,
  endDate: number,
  otherStartDate: number,
  otherEndDate: number
): boolean {
  return startDate < otherEndDate && endDate > otherStartDate;
}
