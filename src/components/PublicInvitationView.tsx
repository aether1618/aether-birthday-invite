import { Camera, Volume2, VolumeX } from 'lucide-react';
import { motion } from 'motion/react';
import { EventSettings, RsvpRecord, RsvpSubmissionInput } from '../types/invitation';
import { CountdownFilmstripSection } from './CountdownFilmstripSection';
import { Footer } from './Footer';
import { MusicPlayerCard } from './MusicPlayerCard';
import {
  BalloonNumberDisplay,
  DoubleSparkleSvg,
  RibbonBowSvg,
  ScallopedPhotoFrame,
  SparkleStarSvg,
} from './ReferenceIllustrations';
import { ResilientImage } from './ResilientImage';
import { RsvpBurgundySection } from './RsvpBurgundySection';
import { SaveTheDateSection } from './SaveTheDateSection';
import { YouTubeBackgroundPlayer } from './YouTubeBackgroundPlayer';

interface PublicInvitationViewProps {
  settings: EventSettings;
  rsvps: RsvpRecord[];
  isHostAuthenticated: boolean;
  isMusicPlaying: boolean;
  onToggleMusic: () => void;
  onSubmitRsvp: (input: RsvpSubmissionInput) => Promise<{
    ok: boolean;
    record?: RsvpRecord;
    error?: string;
    isDuplicate?: boolean;
  }>;
  onOpenHostAuth: () => void;
}

export function PublicInvitationView({
  settings,
  rsvps,
  isHostAuthenticated,
  isMusicPlaying,
  onToggleMusic,
  onSubmitRsvp,
  onOpenHostAuth,
}: PublicInvitationViewProps) {
  return (
    <div
      className="min-h-screen sm:py-6 sm:px-4"
      style={{ backgroundColor: '#EADCDC' }}
    >
      {/* Hidden/Minimized Responsive YouTube Background Player */}
      {settings.musicMode === 'youtube' && settings.youtubeVideoId && (
        <YouTubeBackgroundPlayer
          videoId={settings.youtubeVideoId}
          isPlaying={isMusicPlaying}
        />
      )}

      {/* Centered Sleek Mobile Frame */}
      <main
        className="mx-auto w-full max-w-[430px] sm:rounded-[24px] sm:shadow-[0_24px_64px_-20px_rgba(43,37,35,0.22)] overflow-hidden relative"
        style={{ backgroundColor: settings.backgroundColor }}
      >
        {/* Floating Mute / Unmute Button */}
        <button
          type="button"
          onClick={onToggleMusic}
          aria-label={isMusicPlaying ? 'Mute music' : 'Unmute music'}
          title={isMusicPlaying ? 'Mute music' : 'Unmute music'}
          className="fixed sm:sticky top-4 right-4 sm:ml-auto sm:mr-4 z-40 h-10 px-3 rounded-[12px] bg-[#FAF6F0]/95 backdrop-blur-md border border-[#7C1D1D]/35 text-[#7C1D1D] shadow-md inline-flex items-center gap-1.5 hover:bg-white transition-colors cursor-pointer"
        >
          {isMusicPlaying ? (
            <>
              <Volume2 className="w-4 h-4 shrink-0" />
              <span className="font-hand text-xs font-semibold whitespace-nowrap">
                Mute Music
              </span>
            </>
          ) : (
            <>
              <VolumeX className="w-4 h-4 shrink-0 opacity-75" />
              <span className="font-hand text-xs font-semibold whitespace-nowrap">
                Unmute Music
              </span>
            </>
          )}
        </button>

        {/* SECTION 2: Age & Cake Reveal (2-line header: THIS GIRL / IS TURNING) */}
        <header className="px-6 pt-4 sm:pt-1 pb-6 text-center relative">
          <DoubleSparkleSvg className="w-8 h-8 absolute top-44 left-5 opacity-85" />
          <SparkleStarSvg className="w-4 h-4 absolute top-16 right-6 opacity-85" />
          <SparkleStarSvg className="w-5 h-5 absolute bottom-24 right-6 opacity-85" />

          {/* 2-line Permanent Marker Header */}
          <motion.h1
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="font-marker text-[1.65rem] sm:text-[1.85rem] leading-[1.15] text-[#7C1D1D] tracking-[0.05em] uppercase mb-2"
          >
            <span className="block -rotate-[0.8deg]">
              {settings.heroHeadlineLine1 || 'THIS GIRL'}
            </span>
            <span className="block rotate-[0.5deg]">
              {settings.heroHeadlineLine2 || 'IS TURNING'}
            </span>
          </motion.h1>

          {/* Giant Crayon Age Number positioned high behind shoulders/head + Clean Transparent PNG Cutout Photo */}
          <div className="relative flex flex-col items-center justify-center pt-1 pb-2">
            {/* Scattered Crimson Line-Art Bows */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.35, duration: 0.45 }}
              className="absolute left-0 top-12 -rotate-12 z-20 pointer-events-none"
            >
              <RibbonBowSvg className="w-12 h-11" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.4, duration: 0.45 }}
              className="absolute right-0 -top-6 rotate-12 z-20 pointer-events-none"
            >
              <RibbonBowSvg className="w-12 h-11" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.48, duration: 0.45 }}
              className="absolute -right-1 top-32 rotate-6 z-20 pointer-events-none"
            >
              <RibbonBowSvg className="w-12 h-11" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.55, duration: 0.45 }}
              className="absolute left-1 bottom-12 -rotate-6 z-20 pointer-events-none"
            >
              <RibbonBowSvg className="w-12 h-11" />
            </motion.div>

            <div className="relative flex flex-col items-center justify-end w-full pt-2">
              {/* Giant Textured Crayon Crimson Number positioned higher up (above chest level, behind shoulders & head) */}
              <motion.div
                initial={{ opacity: 0, scale: 0.78 }}
                animate={{ opacity: 0.98, scale: 1 }}
                transition={{ delay: 0.15, type: 'spring', stiffness: 160, damping: 14 }}
                className="absolute -top-2 left-1/2 -translate-x-1/2 z-0 pointer-events-none"
              >
                <BalloonNumberDisplay value={settings.ageNumber} />
              </motion.div>

              {/* Transparent PNG Cutout Photo rendered directly over the giant red number with soft bottom fade */}
              <motion.div
                initial={{ opacity: 0, y: 26 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.28, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                className="relative z-10 mt-14 flex flex-col items-center w-full"
              >
                {settings.heroCutoutPhoto ? (
                  <ResilientImage
                    src={settings.heroCutoutPhoto}
                    alt={settings.celebrantName}
                    className={`h-[260px] sm:h-[280px] w-auto max-w-[280px] object-contain object-bottom cutout-bottom-fade select-none ${
                      settings.heroCutoutGrayscale ? 'grayscale contrast-115' : ''
                    }`}
                  />
                ) : (
                  <div className="h-[220px] flex items-center justify-center text-[#7C1D1D]/45">
                    <Camera className="w-7 h-7" />
                  </div>
                )}
              </motion.div>
            </div>
          </div>

          {/* Patrick Hand Quote */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.55, duration: 0.5 }}
            className="max-w-[335px] mx-auto pt-3"
          >
            <p className="font-hand text-[15px] text-[#3A1C1C]/95 leading-snug">
              {settings.quoteText}
            </p>
            {settings.quoteAuthor && (
              <p className="font-hand text-sm text-[#7C1D1D] mt-1">
                — {settings.quoteAuthor}
              </p>
            )}
          </motion.div>
        </header>

        {/* SECTION 3: Dark Spotify-Style Music Player Card */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45 }}
        >
          <MusicPlayerCard
            settings={settings}
            isPlaying={isMusicPlaying}
            onTogglePlay={onToggleMusic}
          />
        </motion.div>

        {/* SECTION 4: Heartfelt Invitation Message + Celebrant Portrait */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5 }}
          className="px-6 py-8 text-center relative"
        >
          <SparkleStarSvg className="w-4 h-4 absolute top-10 left-5 opacity-80" />
          <SparkleStarSvg className="w-4 h-4 absolute bottom-16 right-6 opacity-80" />

          <div className="max-w-[335px] mx-auto space-y-4 mb-7">
            <p className="font-hand text-base text-[#3A1C1C]/95 leading-relaxed">
              {settings.invitationText}
            </p>
            {settings.invitationSubtext && (
              <p className="font-hand text-[15px] text-[#7C1D1D]/90">
                {settings.invitationSubtext}
              </p>
            )}
          </div>

          <div className="relative inline-flex flex-col items-center">
            <h2 className="font-marker text-2xl sm:text-[1.8rem] text-[#7C1D1D] mb-4 -rotate-[1deg]">
              {settings.celebrantName}
            </h2>

            <div className="relative">
              <RibbonBowSvg className="w-12 h-11 absolute -top-5 left-1/2 -translate-x-1/2 z-30 pointer-events-none" />
              <DoubleSparkleSvg className="w-8 h-8 absolute top-6 -right-8 z-20" />
              <SparkleStarSvg className="w-4 h-4 absolute bottom-8 -left-6 z-20 opacity-80" />

              <ScallopedPhotoFrame variant="rounded">
                <div className="w-48 h-52 sm:w-52 sm:h-56 bg-[#FAF6F0]">
                  {settings.portraitPhoto ? (
                    <ResilientImage
                      src={settings.portraitPhoto}
                      alt={settings.celebrantName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-[#7C1D1D]/45 p-4">
                      <Camera className="w-7 h-7 mb-1.5" />
                      <span className="text-xs font-hand">Portrait Photo</span>
                    </div>
                  )}
                </div>
              </ScallopedPhotoFrame>
            </div>
          </div>
        </motion.section>

        {/* SECTION 5: SAVE THE DATE + Disco Ball + 3-Day Calendar + Venue & Map */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5 }}
        >
          <SaveTheDateSection settings={settings} />
        </motion.div>

        {/* SECTION 6: Deep Burgundy "You are invited!" RSVP */}
        <RsvpBurgundySection
          settings={settings}
          rsvps={rsvps}
          isHostAuthenticated={isHostAuthenticated}
          onSubmitRsvp={onSubmitRsvp}
        />

        {/* SECTION 7: Birthday Story */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5 }}
          aria-labelledby="story-heading"
          className="px-6 py-10 text-center relative"
        >
          <SparkleStarSvg className="w-4 h-4 absolute top-12 right-7 opacity-75" />
          <SparkleStarSvg className="w-4 h-4 absolute bottom-10 left-6 opacity-75" />

          <h2
            id="story-heading"
            className="font-marker text-2xl sm:text-[1.75rem] text-[#7C1D1D] mb-5 -rotate-[0.8deg]"
          >
            {settings.storyTitle}
          </h2>

          <div className="max-w-[350px] mx-auto space-y-4">
            {settings.storyParagraphs.map((paragraph, idx) => (
              <p
                key={idx}
                className="font-hand text-[15px] text-[#3A1C1C]/95 leading-relaxed"
              >
                {paragraph}
              </p>
            ))}
          </div>
        </motion.section>

        {/* SECTION 8: SEE YOU ON + Countdown + Tilted Filmstrip Collage + Cake */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5 }}
        >
          <CountdownFilmstripSection settings={settings} />
        </motion.div>

        {/* SECTION 9: Created by Aether Footer */}
        <Footer onOpenHostAuth={onOpenHostAuth} />
      </main>
    </div>
  );
}
