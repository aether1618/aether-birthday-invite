import { useEffect, useState } from 'react';
import { Camera, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { EventSettings } from '../types/invitation';
import { CakeWithCandlesSvg, SparkleStarSvg } from './ReferenceIllustrations';
import { ResilientImage } from './ResilientImage';

interface CountdownFilmstripSectionProps {
  settings: EventSettings;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

function calculateTimeLeft(targetIso: string): TimeLeft {
  const targetMs = new Date(targetIso).getTime();
  if (Number.isNaN(targetMs)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: false };
  }
  const diff = targetMs - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    isPast: false,
  };
}

function formatShortDotDate(isoString: string): string {
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return '25.01.27';
  const pad = (n: number) => String(n).padStart(2, '0');
  const yy = String(d.getFullYear()).slice(-2);
  return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${yy}`;
}

export function CountdownFilmstripSection({ settings }: CountdownFilmstripSectionProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() =>
    calculateTimeLeft(settings.eventDateISO),
  );
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    setTimeLeft(calculateTimeLeft(settings.eventDateISO));
    const timer = window.setInterval(() => {
      setTimeLeft(calculateTimeLeft(settings.eventDateISO));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [settings.eventDateISO]);

  const filmPhotos = [
    settings.galleryPhotos[0] || '',
    settings.galleryPhotos[1] || '',
    settings.galleryPhotos[2] || '',
  ];

  const validLightboxPhotos = filmPhotos.filter(Boolean);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight' && validLightboxPhotos.length > 0) {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % validLightboxPhotos.length,
        );
      }
      if (e.key === 'ArrowLeft' && validLightboxPhotos.length > 0) {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + validLightboxPhotos.length) % validLightboxPhotos.length,
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, validLightboxPhotos.length]);

  const shortDate = formatShortDotDate(settings.eventDateISO);
  const pad = (n: number) => String(n).padStart(2, '0');

  return (
    <section
      aria-labelledby="countdown-see-you-heading"
      className="px-4 sm:px-5 pt-4 pb-10 overflow-hidden"
    >
      <div className="grid grid-cols-12 gap-2.5 items-start">
        {/* Left Column: SEE YOU ON + Countdown + Cake Sketch */}
        <div className="col-span-7 pt-2">
          <h2
            id="countdown-see-you-heading"
            className="font-marker text-[1.45rem] sm:text-[1.6rem] leading-[1.12] text-[#7C1D1D] uppercase mb-3 -rotate-[1deg]"
          >
            <span className="block">SEE YOU</span>
            <span className="block tabular-nums mt-0.5">ON {shortDate}</span>
          </h2>

          <div aria-label="Countdown Timer" className="mb-4">
            {timeLeft.isPast ? (
              <p className="font-marker text-lg text-[#7C1D1D]">
                The celebration day is here!
              </p>
            ) : (
              <div>
                <div className="font-marker text-[1.5rem] sm:text-[1.7rem] text-[#7C1D1D] tabular-nums tracking-tight leading-none">
                  {pad(timeLeft.days)}:{pad(timeLeft.hours)}:{pad(timeLeft.minutes)}:
                  {pad(timeLeft.seconds)}
                </div>
                <div className="grid grid-cols-4 font-hand text-[10px] font-bold text-[#3A1C1C]/85 tracking-wider mt-1.5 max-w-[205px]">
                  <span>DAYS</span>
                  <span className="text-center">HOURS</span>
                  <span className="text-center">MINUTES</span>
                  <span className="text-right">SECONDS</span>
                </div>
              </div>
            )}
          </div>

          <div className="relative -ml-3 mt-1">
            <SparkleStarSvg className="w-4 h-4 absolute top-2 left-3" />
            <CakeWithCandlesSvg className="w-44 h-40 sm:w-48 sm:h-44" />
          </div>
        </div>

        {/* Right Column: Tilted Crimson Filmstrip Collage */}
        <div className="col-span-5 flex justify-center pt-1">
          <div className="relative w-full max-w-[162px] bg-[#7C1D1D] px-3 py-2.5 rounded-[2px] shadow-[0_14px_30px_-12px_rgba(124,29,29,0.55)] rotate-[3.5deg]">
            <div
              aria-hidden="true"
              className="absolute left-1 top-2 bottom-2 w-1.5 flex flex-col justify-between py-0.5"
            >
              {Array.from({ length: 16 }).map((_, idx) => (
                <span
                  key={`l-${idx}`}
                  className="block w-1.5 h-2 rounded-[1px]"
                  style={{ backgroundColor: settings.backgroundColor }}
                />
              ))}
            </div>

            <div
              aria-hidden="true"
              className="absolute right-1 top-2 bottom-2 w-1.5 flex flex-col justify-between py-0.5"
            >
              {Array.from({ length: 16 }).map((_, idx) => (
                <span
                  key={`r-${idx}`}
                  className="block w-1.5 h-2 rounded-[1px]"
                  style={{ backgroundColor: settings.backgroundColor }}
                />
              ))}
            </div>

            <div className="space-y-2.5 px-1">
              {filmPhotos.map((src, idx) => {
                const validIndex = validLightboxPhotos.indexOf(src);
                return (
                  <button
                    key={`film-${idx}`}
                    type="button"
                    disabled={!src}
                    onClick={() => {
                      if (src && validIndex >= 0) setLightboxIndex(validIndex);
                    }}
                    aria-label={
                      src
                        ? `Open memory photo ${idx + 1}`
                        : `Memory photo ${idx + 1} not uploaded`
                    }
                    className={`block w-full aspect-[4/3] bg-[#FAF6F0] overflow-hidden rounded-[2px] border border-white/25 ${
                      src ? 'cursor-pointer hover:opacity-95 transition-opacity' : 'cursor-default'
                    }`}
                  >
                    {src ? (
                      <ResilientImage
                        src={src}
                        alt={`${settings.celebrantName} · Memory ${idx + 1}`}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-[#7C1D1D]/45">
                        <Camera className="w-5 h-5" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Lightbox Preview */}
      {lightboxIndex !== null && validLightboxPhotos[lightboxIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photo Lightbox"
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="w-full max-w-lg bg-white rounded-[12px] overflow-hidden border-2 border-[#7C1D1D] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-2.5 bg-[#F6ECEC] border-b border-[#7C1D1D]/20">
              <span className="text-xs font-semibold text-[#7C1D1D] tabular-nums">
                {lightboxIndex + 1} / {validLightboxPhotos.length}
              </span>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-md text-[#7C1D1D] hover:bg-[#7C1D1D]/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="aspect-[4/3] bg-[#FAF6F0]">
              <ResilientImage
                src={validLightboxPhotos[lightboxIndex]}
                alt={`${settings.celebrantName} photo`}
                className="w-full h-full object-cover"
              />
            </div>
            {validLightboxPhotos.length > 1 && (
              <div className="flex items-center justify-between px-4 py-3 bg-white border-t border-[#7C1D1D]/15">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex(
                      (lightboxIndex - 1 + validLightboxPhotos.length) %
                        validLightboxPhotos.length,
                    )
                  }
                  aria-label="Previous"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-md border border-[#7C1D1D]/30 text-[#7C1D1D] cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((lightboxIndex + 1) % validLightboxPhotos.length)
                  }
                  aria-label="Next"
                  className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-md border border-[#7C1D1D]/30 text-[#7C1D1D] cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
