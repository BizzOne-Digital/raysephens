// Ray's booking rules (America/Toronto). Change here if the client updates availability.
export const TIMEZONE = 'America/Toronto';
export const DURATION_MIN = 30;
export const BUFFER_MIN = 15;
export const MAX_DAYS_AHEAD = 30;
export const MIN_BUSINESS_DAYS_AHEAD = 1;

// 0 = Sunday ... 6 = Saturday. Times are minutes from midnight. Missing day = closed.
const HOURS = {
  0: { start: 12 * 60, end: 17 * 60 },        // Sun 12:00 PM – 5:00 PM
  2: { start: 17 * 60 + 30, end: 21 * 60 + 30 }, // Tue 5:30 PM – 9:30 PM
  3: { start: 17 * 60 + 30, end: 21 * 60 + 30 }, // Wed
  4: { start: 17 * 60 + 30, end: 21 * 60 + 30 }, // Thu
  6: { start: 11 * 60, end: 16 * 60 },        // Sat 11:00 AM – 4:00 PM
};

const pad = n => String(n).padStart(2, '0');

function formatTime(min) {
  const h = Math.floor(min / 60), m = min % 60;
  return `${((h + 11) % 12) + 1}:${pad(m)} ${h >= 12 ? 'PM' : 'AM'}`;
}

// "YYYY-MM-DD" -> day of week (date-only, no timezone drift)
function dayOfWeek(dateStr) {
  const [y, mo, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, mo - 1, d)).getUTCDay();
}

function addDays(dateStr, n) {
  const [y, mo, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, mo - 1, d + n)).toISOString().slice(0, 10);
}

// Today's date in Toronto, regardless of server timezone.
export function todayToronto() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: TIMEZONE }).format(new Date());
}

// Earliest bookable date: after at least one full business day (Mon–Fri) has passed.
// e.g. booked Tuesday -> Wednesday onward; booked Friday/Sat/Sun -> Tuesday onward (Mon closed).
export function bookingWindow(today = todayToronto()) {
  let earliest = today, businessDays = 0;
  while (businessDays < MIN_BUSINESS_DAYS_AHEAD) {
    earliest = addDays(earliest, 1);
    const dow = dayOfWeek(earliest);
    if (dow >= 1 && dow <= 5) businessDays++;
  }
  return { earliest, latest: addDays(today, MAX_DAYS_AHEAD) };
}

// Allowed start times for a date: 30-min appointments with a 15-min gap, ending by close.
export function allowedTimes(dateStr) {
  const hours = HOURS[dayOfWeek(dateStr)];
  if (!hours) return [];
  const times = [];
  for (let t = hours.start; t + DURATION_MIN <= hours.end; t += DURATION_MIN + BUFFER_MIN) {
    times.push(formatTime(t));
  }
  return times;
}

export function isWithinWindow(dateStr, today) {
  const { earliest, latest } = bookingWindow(today);
  return dateStr >= earliest && dateStr <= latest;
}

export function isValidSlot(dateStr, time) {
  return allowedTimes(dateStr).includes(time);
}

// All valid dates in the current booking window.
export function windowDates(today) {
  const { earliest, latest } = bookingWindow(today);
  const dates = [];
  for (let d = earliest; d <= latest; d = addDays(d, 1)) {
    if (allowedTimes(d).length) dates.push(d);
  }
  return dates;
}
