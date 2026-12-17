// client/src/lib/formatDate.ts
// Dates are shown in Bangladesh time, whatever the visitor's computer is set to.
const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'Asia/Dhaka',
});
const dateTimeFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
  timeZone: 'Asia/Dhaka',
});

/** "10 Dec 2026" */
export const formatDate = (iso: string) => dateFormat.format(new Date(iso));
/** "10 Dec, 8:14 pm" */
export const formatDateTime = (iso: string) => dateTimeFormat.format(new Date(iso));
