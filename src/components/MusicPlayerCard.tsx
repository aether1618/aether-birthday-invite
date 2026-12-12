import {
  Music,
  Pause,
  Play,
  Repeat,
  RotateCcw,
  Shuffle,
  SkipBack,
  SkipForward,
} from 'lucide-react';
import { BUILT_IN_MELODIES } from '../services/storageService';
import { EventSettings } from '../types/invitation';
import { buildYouTubeThumbnailUrl } from '../utils/youtube';
import { ResilientImage } from './ResilientImage';

interface MusicPlayerCardProps {
  settings: EventSettings;
  isPlaying: boolean;
  onTogglePlay: () => void;
}

export function MusicPlayerCard({
  settings,
  isPlaying,
  onTogglePlay,
}: MusicPlayerCardProps) {
  const activeBuiltIn =
    BUILT_IN_MELODIES.find((m) => m.id === settings.builtInMelody) ||
    BUILT_IN_MELODIES[0];

  let trackTitle = activeBuiltIn.title;
  let thumbSrc = settings.musicThumbPhoto;

  if (settings.musicMode === 'youtube' && settings.youtubeVideoId) {
    trackTitle = `${settings.celebrantName} · Birthday Melody`;
    if (!thumbSrc) {
      thumbSrc = buildYouTubeThumbnailUrl(settings.youtubeVideoId);
    }
  } else if (settings.musicMode === 'custom' && settings.customAudioName) {
    trackTitle = settings.customAudioName;
  }

  return (
    <div className="px-6 py-4">
      <div
        aria-label={trackTitle}
        className="max-w-[330px] mx-auto rounded-[16px] bg-[#0B0A0A] text-white p-3.5 shadow-[0_14px_30px_-14px_rgba(11,10,10,0.65)]"
      >
        <div className="flex items-center gap-3.5">
          {/* Square Thumbnail */}
          <div className="w-20 h-20 rounded-[10px] overflow-hidden bg-[#262220] shrink-0 flex items-center justify-center">
            {thumbSrc ? (
              <ResilientImage
                src={thumbSrc}
                alt={trackTitle}
                className="w-full h-full object-cover"
              />
            ) : (
              <Music className="w-6 h-6 text-white/60" />
            )}
          </div>

          {/* Right Column: Crimson Progress Bar + Timestamps + 5 Player Icons */}
          <div className="min-w-0 flex-1 flex flex-col justify-center gap-2.5 pr-1">
            <div>
              <div className="relative h-[3px] w-full rounded-full bg-white/30">
                <div
                  className={`h-full rounded-full bg-[#7C1D1D] transition-all duration-500 ${
                    isPlaying ? 'w-3/5' : 'w-1/3'
                  }`}
                />
                <span
                  aria-hidden="true"
                  className={`w-2.5 h-2.5 rounded-full bg-[#7C1D1D] absolute top-1/2 -translate-y-1/2 transition-all duration-500 ${
                    isPlaying ? 'left-[58%]' : 'left-[31%]'
                  }`}
                />
              </div>

              <div className="flex items-center justify-between font-hand text-xs text-white/75 tabular-nums mt-1.5">
                <span>{isPlaying ? '01:10' : '00:00'}</span>
                <span>04:10</span>
              </div>
            </div>

            {/* Playback Icons Row */}
            <div className="flex items-center justify-between px-1">
              <span aria-hidden="true" className="text-white/70">
                <Repeat className="w-3.5 h-3.5" />
              </span>

              <button
                type="button"
                onClick={onTogglePlay}
                aria-label="Restart or toggle music"
                className="text-white/90 hover:text-white transition-colors cursor-pointer"
              >
                <SkipBack className="w-4 h-4 fill-current" />
              </button>

              <button
                type="button"
                onClick={onTogglePlay}
                aria-label={isPlaying ? 'Pause music' : 'Play music'}
                className="w-8 h-8 rounded-full text-white hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer"
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5 fill-current" />
                ) : (
                  <Play className="w-5 h-5 fill-current ml-0.5" />
                )}
              </button>

              <button
                type="button"
                onClick={onTogglePlay}
                aria-label="Play or toggle music"
                className="text-white/90 hover:text-white transition-colors cursor-pointer"
              >
                <SkipForward className="w-4 h-4 fill-current" />
              </button>

              <span aria-hidden="true" className="text-white/70">
                <Shuffle className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </div>
      </div>

      <p className="mt-2.5 text-center text-sm font-hand text-[#3A1C1C]/85 inline-flex items-center justify-center gap-1.5 w-full">
        <span>Click play button to listen..</span>
        {isPlaying && <RotateCcw className="w-3 h-3 opacity-60 animate-spin" />}
      </p>
    </div>
  );
}
