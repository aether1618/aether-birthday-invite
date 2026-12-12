import { EventSettings } from '../types/invitation';

function formatIcsDateUTC(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${date.getUTCFullYear()}` +
    `${pad(date.getUTCMonth() + 1)}` +
    `${pad(date.getUTCDate())}T` +
    `${pad(date.getUTCHours())}` +
    `${pad(date.getUTCMinutes())}` +
    `${pad(date.getUTCSeconds())}Z`
  );
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

export function downloadEventCalendarIcs(settings: EventSettings): boolean {
  const parsedStart = new Date(settings.eventDateISO);
  if (Number.isNaN(parsedStart.getTime())) {
    return false;
  }

  const parsedEnd = new Date(parsedStart.getTime() + 4 * 60 * 60 * 1000);
  const now = new Date();
  const summary = `${settings.celebrantName} · ${settings.partyHeading}`;

  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Aether//Birthday Invitation//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${settings.id}@aether-invitation`,
    `DTSTAMP:${formatIcsDateUTC(now)}`,
    `DTSTART:${formatIcsDateUTC(parsedStart)}`,
    `DTEND:${formatIcsDateUTC(parsedEnd)}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `LOCATION:${escapeIcsText(`${settings.venueName}, ${settings.venueAddress}`)}`,
    `DESCRIPTION:${escapeIcsText(settings.invitationText)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([icsLines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${settings.celebrantName || 'birthday'}-invitation.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}

export function buildGoogleMapsUrl(query: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function buildYandexMapsUrl(query: string): string {
  return `https://yandex.com/maps/?text=${encodeURIComponent(query)}`;
}
