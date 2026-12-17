import { google } from 'googleapis';

const TIMEZONE = 'America/Toronto';
const DURATION_MIN = 30;

function getAuth() {
  const clientEmail = process.env.GOOGLE_CLIENT_EMAIL;
  const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (!clientEmail || !privateKey) return null;

  return new google.auth.JWT({
    email: clientEmail,
    key: privateKey,
    scopes: ['https://www.googleapis.com/auth/calendar'],
  });
}

// Parses "10:00 AM" -> { h, m }. Defaults to 10:00.
function parseTime(preferredTime) {
  const match = preferredTime?.match(/(\d+):(\d+)\s*(AM|PM)/i);
  if (!match) return { h: 10, m: 0 };
  let h = parseInt(match[1], 10) % 12;
  if (match[3].toUpperCase() === 'PM') h += 12;
  return { h, m: parseInt(match[2], 10) };
}

const pad = n => String(n).padStart(2, '0');

// Returns wall-clock strings (no UTC offset) so Google applies TIMEZONE itself,
// regardless of the server's own timezone (Vercel runs in UTC).
export function buildTimes(preferredDate, preferredTime) {
  const date = preferredDate || new Date(Date.now() + 86400000).toISOString().slice(0, 10);
  const { h, m } = parseTime(preferredTime);
  const total = h * 60 + m + DURATION_MIN;
  return {
    start: `${date}T${pad(h)}:${pad(m)}:00`,
    end: `${date}T${pad(Math.floor(total / 60) % 24)}:${pad(total % 60)}:00`,
  };
}

// Creates a 30-minute consultation event on the business calendar.
// A service account cannot invite attendees or create Meet links without domain-wide
// delegation, so the client is notified by email (routes/booking.js) instead.
// Returns { eventId, meetLink, htmlLink } or null if Google Calendar isn't configured.
export async function createBookingEvent(booking) {
  const auth = getAuth();
  const calendarId = process.env.GOOGLE_CALENDAR_ID;
  if (!auth || !calendarId) {
    console.warn('Google Calendar not configured — skipping calendar event creation.');
    return null;
  }

  const calendar = google.calendar({ version: 'v3', auth });
  const { start, end } = buildTimes(booking.preferredDate, booking.preferredTime);

  const event = {
    summary: `Consultation — ${booking.name} (${booking.service})`,
    description: [
      `Service: ${booking.service}`,
      `Client: ${booking.name} <${booking.email}>`,
      `Phone: ${booking.phone}`,
      `Notes: ${booking.message || 'None'}`,
    ].join('\n'),
    start: { dateTime: start, timeZone: TIMEZONE },
    end: { dateTime: end, timeZone: TIMEZONE },
    reminders: {
      useDefault: false,
      overrides: [
        { method: 'email', minutes: 24 * 60 },
        { method: 'popup', minutes: 30 },
      ],
    },
  };

  const response = await calendar.events.insert({ calendarId, resource: event });

  return {
    eventId: response.data.id,
    meetLink: null,
    htmlLink: response.data.htmlLink || null,
  };
}
