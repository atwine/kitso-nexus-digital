// Botswana's public holidays, so Contact doesn't say "We're open now" on one.
// Add the next year's dates each December. A year that's missing counts as having no holidays.
// 2026: https://gov.bw/public-holidays. 2027: https://www.bse.co.bw/market-holidays
// (Botswana Stock Exchange), read on 25 December 2026.
export const PUBLIC_HOLIDAYS: ReadonlySet<string> = new Set([
  "2026-12-25", // Christmas Day
  "2026-12-26", // Boxing Day
  "2027-01-01", // New Year's Day
  "2027-01-02", // Public holiday
  "2027-03-26", // Good Friday
  "2027-03-27", // Public holiday
  "2027-03-29", // Easter Monday
  "2027-05-01", // Labour Day
  "2027-05-06", // Ascension Day
  "2027-07-01", // Sir Seretse Khama Day
  "2027-07-19", // President's Day
  "2027-07-20", // Public holiday
  "2027-09-30", // Botswana Day
  "2027-10-01", // Public holiday
  "2027-12-25", // Christmas Day
  "2027-12-26", // Boxing Day
  "2027-12-27", // Public holiday
]);
