import { ExternalLink, MapPin } from 'lucide-react';
import { EventSettings } from '../types/invitation';
import { buildGoogleMapsUrl, buildYandexMapsUrl } from '../utils/calendar';
import { DiscoBallSvg, SketchyOvalSvg } from './ReferenceIllustrations';

interface SaveTheDateSectionProps {
  settings: EventSettings;
}

const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

function getThreeDayCalendar(isoDate: string): Array<{
  dayNumber: number;
  weekday: string;
  isEventDay: boolean;
}> {
  const parsed = new Date(isoDate);
  const baseDate = Number.isNaN(parsed.getTime()) ? new Date('2027-01-25T18:00:00') : parsed;

  return [-1, 0, 1].map((offset) => {
    const d = new Date(baseDate);
    d.setDate(baseDate.getDate() + offset);
    return {
      dayNumber: d.getDate(),
      weekday: WEEKDAYS[d.getDay()],
      isEventDay: offset === 0,
    };
  });
}

export function SaveTheDateSection({ settings }: SaveTheDateSectionProps) {
  const calendarDays = getThreeDayCalendar(settings.eventDateISO);
  const googleMapsUrl = buildGoogleMapsUrl(settings.mapQuery || settings.venueAddress);
  const yandexMapsUrl = buildYandexMapsUrl(settings.mapQuery || settings.venueAddress);

  return (
    <section aria-labelledby="save-date-heading" className="px-5 py-9 text-center">
      {/* Disco Ball + Angled SAVE THE DATE Header */}
      <div className="flex items-center justify-between gap-2 max-w-[360px] mx-auto mb-5">
        <DiscoBallSvg className="w-24 h-28 shrink-0 -ml-1" />

        <div className="text-right pr-2 -rotate-3">
          <h2
            id="save-date-heading"
            className="font-marker text-[1.9rem] leading-[1.08] text-[#7C1D1D] uppercase"
          >
            <span className="block">SAVE</span>
            <span className="block">THE</span>
            <span className="block">DATE!</span>
          </h2>
        </div>
      </div>

      {/* 3-Day Mini Calendar Strip with Hand-Drawn Sketchy Oval */}
      <div className="max-w-[360px] mx-auto mb-7">
        <div className="grid grid-cols-3 text-sm font-hand font-bold text-[#3A1C1C]/85 pb-2">
          {calendarDays.map((day) => (
            <div key={`wk-${day.dayNumber}`} className="truncate px-1">
              {day.weekday}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-3 border-y-[1.5px] border-[#7C1D1D] divide-x-[1.5px] divide-[#7C1D1D]">
          {calendarDays.map((day) => (
            <div
              key={`num-${day.dayNumber}`}
              className="flex flex-col items-center justify-center py-4 relative"
            >
              {day.isEventDay ? (
                <div className="relative flex flex-col items-center">
                  <div className="relative w-16 h-12 flex items-center justify-center">
                    <SketchyOvalSvg className="absolute inset-0 w-full h-full pointer-events-none" />
                    <span className="font-marker text-2xl text-[#2B2523] tabular-nums relative z-10">
                      {day.dayNumber}
                    </span>
                  </div>
                  <span className="mt-0.5 font-hand italic text-xs font-bold text-[#7C1D1D] whitespace-nowrap">
                    D-day !!
                  </span>
                </div>
              ) : (
                <span className="font-marker text-2xl text-[#2B2523] tabular-nums">
                  {day.dayNumber}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Event Details & Venue */}
      <div className="max-w-[340px] mx-auto space-y-2.5 mb-6">
        <h3 className="font-marker text-2xl text-[#7C1D1D] leading-tight -rotate-[0.6deg]">
          {settings.partyHeading}
        </h3>
        <div className="font-hand text-base text-[#3A1C1C]/90 leading-snug">
          <p>{settings.displayDateLine}</p>
          <p className="font-bold tabular-nums">Time: {settings.displayTime}</p>
        </div>

        <div className="pt-2">
          <p className="text-sm font-extrabold tracking-widest text-[#2B2523] uppercase">
            {settings.venueName}
          </p>
          <p className="font-hand text-sm text-[#3A1C1C]/80 leading-relaxed mt-1">
            {settings.venueAddress}
          </p>
        </div>
      </div>

      {/* Compact Timeline */}
      {settings.timeline.length > 0 && (
        <div className="max-w-[340px] mx-auto mb-6 border-t border-b border-[#7C1D1D]/25 py-3.5 text-left space-y-2.5">
          <p className="text-xs font-bold tracking-widest text-[#7C1D1D] uppercase text-center mb-1.5">
            Evening Schedule
          </p>
          {settings.timeline.map((item) => (
            <div key={item.id} className="flex items-start gap-3 text-sm font-hand">
              <span className="font-bold text-[#7C1D1D] tabular-nums shrink-0 pt-0.5 w-11">
                {item.time}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-[#2B2523]">{item.title}</p>
                {item.description && (
                  <p className="text-[#3A1C1C]/75 text-xs leading-snug mt-0.5">
                    {item.description}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Compact Crimson Map Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-2.5">
        <a
          href={googleMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] px-5 py-2 rounded-[12px] bg-[#7C1D1D] hover:bg-[#5E1414] text-white font-hand text-base inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
        >
          <MapPin className="w-3.5 h-3.5" />
          <span>See Location</span>
        </a>
        <a
          href={yandexMapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] px-4 py-2 rounded-[12px] border border-[#7C1D1D] bg-[#FAF6F0]/75 text-[#7C1D1D] hover:bg-white font-hand text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap"
        >
          <span>Yandex Maps</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </section>
  );
}
