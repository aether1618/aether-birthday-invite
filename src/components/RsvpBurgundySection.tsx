import { FormEvent, useState } from 'react';
import { CalendarPlus, Check, Loader2, MapPin, X } from 'lucide-react';
import { EventSettings, RsvpRecord, RsvpStatus, RsvpSubmissionInput } from '../types/invitation';
import { downloadEventCalendarIcs } from '../utils/calendar';

interface RsvpBurgundySectionProps {
  settings: EventSettings;
  rsvps: RsvpRecord[];
  isHostAuthenticated: boolean;
  onSubmitRsvp: (input: RsvpSubmissionInput) => Promise<{
    ok: boolean;
    record?: RsvpRecord;
    error?: string;
    isDuplicate?: boolean;
  }>;
}

export function RsvpBurgundySection({
  settings,
  rsvps,
  isHostAuthenticated,
  onSubmitRsvp,
}: RsvpBurgundySectionProps) {
  const [status, setStatus] = useState<RsvpStatus>('attending');
  const [guestName, setGuestName] = useState('');
  const [guestCount, setGuestCount] = useState<number>(1);
  const [wish, setWish] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedRecord, setSubmittedRecord] = useState<RsvpRecord | null>(null);
  const [calendarFeedback, setCalendarFeedback] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    const cleanName = guestName.trim();
    if (cleanName.length < 2) {
      setErrorMessage('Please enter your full name (at least 2 characters).');
      return;
    }

    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const result = await onSubmitRsvp({
        guestName: cleanName,
        status,
        guestCount: status === 'attending' ? guestCount : 0,
        wish: wish.trim(),
      });

      if (!result.ok || !result.record) {
        setErrorMessage(result.error || 'Could not submit your RSVP.');
        return;
      }

      setSubmittedRecord(result.record);
      setGuestName('');
      setWish('');
      setGuestCount(1);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDownloadCalendar = () => {
    const ok = downloadEventCalendarIcs(settings);
    setCalendarFeedback(
      ok
        ? 'Calendar invite (.ics) downloaded.'
        : 'Could not generate calendar file.',
    );
  };

  return (
    <section
      id="rsvp-section"
      aria-labelledby="rsvp-burgundy-heading"
      className="bg-[#6A1216] text-white px-5 py-9"
    >
      <div className="max-w-[380px] mx-auto">
        <h2
          id="rsvp-burgundy-heading"
          className="font-marker text-[1.7rem] text-center mb-5 -rotate-[0.6deg]"
        >
          You are invited!
        </h2>

        {/* Compact Event Summary */}
        <div className="font-hand text-sm text-white/90 space-y-1 mb-5">
          <p className="font-bold">{settings.displayDateLine}</p>
          <p className="text-white/80 tabular-nums">{settings.displayTime}</p>
          <p className="flex items-start gap-1.5 text-white/80 pt-0.5">
            <MapPin className="w-3.5 h-3.5 shrink-0 mt-1" />
            <span>
              <strong className="font-bold text-white/95">{settings.venueName}</strong>
              <span className="block text-xs text-white/75">{settings.venueAddress}</span>
            </span>
          </p>
        </div>

        {submittedRecord ? (
          <div className="rounded-xl bg-[#7D262A] border border-white/20 p-5 text-center space-y-4 mb-6">
            <div className="w-10 h-10 rounded-full bg-white text-[#6A1216] flex items-center justify-center mx-auto">
              <Check className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-marker text-lg mb-1">
                Thank you, {submittedRecord.guestName}
              </h3>
              <p className="font-hand text-sm text-white/85 leading-relaxed">
                {submittedRecord.status === 'attending'
                  ? `Your attendance is confirmed (${submittedRecord.guestCount} ${
                      submittedRecord.guestCount === 1 ? 'guest' : 'guests'
                    }). We can't wait to celebrate with you!`
                  : 'Thank you for letting us know and for your warm wishes.'}
              </p>
            </div>

            <div className="flex flex-col gap-2">
              {submittedRecord.status === 'attending' && (
                <button
                  type="button"
                  onClick={handleDownloadCalendar}
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-[12px] bg-white text-[#6A1216] hover:bg-[#FAF6F0] font-hand font-bold text-base inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <CalendarPlus className="w-4 h-4" />
                  <span>Add to Calendar</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setSubmittedRecord(null);
                  setCalendarFeedback(null);
                }}
                className="min-h-[40px] px-4 py-2 rounded-[12px] border border-white/30 font-hand text-sm text-white/90 hover:bg-white/10 cursor-pointer"
              >
                Send Another Response
              </button>
            </div>
            {calendarFeedback && (
              <p className="text-xs text-white/90 font-hand" role="status">
                {calendarFeedback}
              </p>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-3.5 mb-6">
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setStatus('attending')}
                aria-pressed={status === 'attending'}
                className={`min-h-[76px] p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 font-hand text-base font-bold transition-all cursor-pointer ${
                  status === 'attending'
                    ? 'bg-white text-[#6A1216] border-white shadow-md'
                    : 'bg-[#7D262A] text-white border-white/15 hover:bg-[#8A3034]'
                }`}
              >
                <Check className="w-4 h-4" />
                <span>Attending</span>
              </button>

              <button
                type="button"
                onClick={() => setStatus('declined')}
                aria-pressed={status === 'declined'}
                className={`min-h-[76px] p-3 rounded-xl border flex flex-col items-center justify-center gap-1.5 font-hand text-base font-bold transition-all cursor-pointer ${
                  status === 'declined'
                    ? 'bg-white text-[#6A1216] border-white shadow-md'
                    : 'bg-[#7D262A] text-white border-white/15 hover:bg-[#8A3034]'
                }`}
              >
                <X className="w-4 h-4" />
                <span>Not Attending</span>
              </button>
            </div>

            <div>
              <label
                htmlFor="burgundy-guest-name"
                className="block font-hand text-xs text-white/85 mb-1"
              >
                Full Name *
              </label>
              <input
                id="burgundy-guest-name"
                type="text"
                value={guestName}
                onChange={(e) => {
                  setGuestName(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="Enter your name"
                className="w-full min-h-[42px] px-3.5 py-2 rounded-lg bg-[#7D262A] border border-white/20 text-white placeholder:text-white/50 text-sm focus:outline-none focus:bg-[#8A3034] focus:border-white"
              />
            </div>

            {status === 'attending' && (
              <div>
                <span className="block font-hand text-xs text-white/85 mb-1">
                  Number of Guests (1–5)
                </span>
                <div className="grid grid-cols-5 gap-1.5">
                  {[1, 2, 3, 4, 5].map((count) => (
                    <button
                      key={count}
                      type="button"
                      onClick={() => setGuestCount(count)}
                      aria-pressed={guestCount === count}
                      className={`min-h-[38px] rounded-lg border text-sm font-bold tabular-nums transition-colors cursor-pointer ${
                        guestCount === count
                          ? 'bg-white text-[#6A1216] border-white'
                          : 'bg-[#7D262A] text-white border-white/20 hover:bg-[#8A3034]'
                      }`}
                    >
                      {count}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="burgundy-guest-wish"
                className="block font-hand text-xs text-white/85 mb-1"
              >
                Birthday Wish
              </label>
              <textarea
                id="burgundy-guest-wish"
                rows={2}
                value={wish}
                onChange={(e) => setWish(e.target.value)}
                placeholder="Leave a warm message for the birthday girl..."
                className="w-full px-3.5 py-2 rounded-lg bg-[#7D262A] border border-white/20 text-white placeholder:text-white/50 text-sm focus:outline-none focus:bg-[#8A3034] focus:border-white resize-y"
              />
            </div>

            {errorMessage && (
              <p
                role="alert"
                className="rounded-lg bg-black/25 border border-white/30 px-3.5 py-2.5 text-xs text-white font-hand"
              >
                {errorMessage}
              </p>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full min-h-[46px] px-5 py-2.5 rounded-[12px] bg-[#7C1D1D] hover:bg-[#5E1414] border-2 border-[#FAF6F0]/90 text-white font-hand italic text-lg inline-flex items-center justify-center gap-2 shadow-md transition-all active:scale-[0.98] cursor-pointer disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Sending...</span>
                </>
              ) : (
                <span>Send RSVP</span>
              )}
            </button>
          </form>
        )}

        {/* Guest Wall (visible only to authenticated host; guests submit privately) */}
        <div className="pt-3 border-t border-white/15">
          {!isHostAuthenticated ? (
            <p className="font-hand text-sm text-white/75 text-center py-1">
              Guest responses are sent privately to the host.
            </p>
          ) : (
            <>
              <h3 className="font-hand text-sm font-bold text-white/90 mb-3">
                Guest Wall {rsvps.length > 0 ? `(${rsvps.length})` : ''}
              </h3>

              {rsvps.length === 0 ? (
                <p className="font-hand text-sm text-white/65 italic py-1.5">
                  Be the first to confirm your attendance and leave a birthday wish!
                </p>
              ) : (
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {rsvps.map((item) => {
                    const initial = item.guestName.trim().charAt(0).toUpperCase() || 'G';
                    return (
                      <div
                        key={item.id}
                        className="rounded-lg bg-[#7D262A] border border-white/15 px-3 py-2.5 flex items-start gap-2.5"
                      >
                        <div className="w-7 h-7 rounded-full bg-white/15 text-white text-xs font-bold flex items-center justify-center shrink-0">
                          {initial}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-sm font-hand font-bold text-white truncate">
                              {item.guestName}
                            </p>
                            <span className="text-xs text-white/70 shrink-0 font-hand">
                              {item.status === 'attending'
                                ? `Attending (${item.guestCount})`
                                : 'Not Attending'}
                            </span>
                          </div>
                          {item.wish && (
                            <p className="font-hand text-xs text-white/85 mt-0.5 leading-snug">
                              {item.wish}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
