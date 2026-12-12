import { useEffect, useState } from 'react';
import { Camera, Lock } from 'lucide-react';
import { motion } from 'motion/react';
import { formatOrdinalAge } from '../services/storageService';
import { EventSettings } from '../types/invitation';
import {
  DoubleSparkleSvg,
  PartyHatSvg,
  RibbonBowSvg,
  ScallopedPhotoFrame,
  SparkleStarSvg,
} from './ReferenceIllustrations';
import { ResilientImage } from './ResilientImage';

interface OpeningEnvelopeProps {
  settings: EventSettings;
  onOpenInvitation: () => void;
  onOpenHostAuth: () => void;
}

export function OpeningEnvelope({
  settings,
  onOpenInvitation,
  onOpenHostAuth,
}: OpeningEnvelopeProps) {
  const line1 = settings.headlinePrefix || 'THIS KID';
  const line2 = settings.headlineMiddle || 'IS TURNING';
  const line3 = formatOrdinalAge(settings.ageNumber || '17');
  const totalChars = line1.length + line2.length + line3.length;

  const [visibleChars, setVisibleChars] = useState<number>(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return totalChars;
    }
    return 0;
  });

  // Typewriter / hand-lettering reveal animation
  useEffect(() => {
    if (visibleChars >= totalChars) return;
    const timer = window.setTimeout(() => {
      setVisibleChars((prev) => Math.min(totalChars, prev + 1));
    }, 45);
    return () => window.clearTimeout(timer);
  }, [visibleChars, totalChars]);

  const shownLine1 = line1.slice(0, Math.min(visibleChars, line1.length));
  const shownLine2 =
    visibleChars > line1.length
      ? line2.slice(0, Math.min(line2.length, visibleChars - line1.length))
      : '';
  const shownLine3 =
    visibleChars > line1.length + line2.length
      ? line3.slice(0, visibleChars - line1.length - line2.length)
      : '';

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center sm:py-6 sm:px-4"
      style={{ backgroundColor: '#EADCDC' }}
    >
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-[430px] min-h-screen sm:min-h-[760px] flex flex-col justify-between px-6 py-9 sm:rounded-[24px] sm:shadow-[0_24px_64px_-20px_rgba(43,37,35,0.22)] relative overflow-hidden"
        style={{ backgroundColor: settings.backgroundColor }}
      >
        {/* Discreet top-right Host Dashboard button so bottom stays cleanly "Created by Aether" */}
        <button
          type="button"
          onClick={onOpenHostAuth}
          aria-label="Host Login"
          title="Host Login"
          className="absolute top-3.5 right-3.5 z-30 min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full text-[#7C1D1D]/45 hover:text-[#7C1D1D] hover:bg-white/60 transition-colors cursor-pointer"
        >
          <Lock className="w-4 h-4" />
        </button>

        {/* Scattered Sparkle Stars matching cover screenshot */}
        <motion.div
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 0.9, scale: 1 }}
          transition={{ delay: 0.25, duration: 0.5 }}
          className="absolute top-40 right-9 pointer-events-none"
        >
          <SparkleStarSvg className="w-5 h-5" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 0.85, scale: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="absolute top-1/2 -translate-y-4 left-6 pointer-events-none"
        >
          <DoubleSparkleSvg className="w-9 h-9" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 0.85, scale: 1 }}
          transition={{ delay: 0.55, duration: 0.5 }}
          className="absolute bottom-40 right-8 pointer-events-none"
        >
          <SparkleStarSvg className="w-5 h-5" />
        </motion.div>

        {/* 3-Line Stacked Permanent Marker Header (THIS KID / IS TURNING / 17TH) */}
        <div className="text-center pt-4 min-h-[144px] relative z-10">
          <h1
            aria-label={`${line1} ${line2} ${line3}`}
            className="font-marker text-[2.25rem] sm:text-[2.45rem] leading-[1.1] tracking-[0.04em] text-[#7C1D1D] uppercase"
          >
            <span className="inline-block min-h-[1.1em] -rotate-[1deg]">
              {shownLine1}
            </span>
            <span className="block mt-1 min-h-[1.1em] rotate-[0.7deg]">
              {shownLine2}
            </span>
            <span className="block mt-1 min-h-[1.1em] -rotate-[0.6deg]">
              {shownLine3}
            </span>
          </h1>
        </div>

        {/* Center Scalloped Crimson Border Frame + Floating Bows + Tilted Red Party Hat */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
          className="relative flex items-center justify-center my-4"
        >
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.45, duration: 0.5 }}
            className="absolute left-0 top-1 -rotate-12 z-10 pointer-events-none"
          >
            <RibbonBowSvg className="w-13 h-12" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.52, duration: 0.5 }}
            className="absolute -left-1 bottom-2 rotate-6 z-10 pointer-events-none"
          >
            <RibbonBowSvg className="w-12 h-11" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.58, duration: 0.5 }}
            className="absolute right-0 top-1/2 -translate-y-4 rotate-12 z-10 pointer-events-none"
          >
            <RibbonBowSvg className="w-13 h-12" />
          </motion.div>

          <div className="relative">
            <motion.div
              initial={{ opacity: 0, y: -14, rotate: 6 }}
              animate={{ opacity: 1, y: 0, rotate: 18 }}
              transition={{ delay: 0.5, type: 'spring', stiffness: 180, damping: 16 }}
              className="absolute -top-11 right-5 z-30 pointer-events-none"
            >
              <PartyHatSvg className="w-16 h-20" />
            </motion.div>

            <ScallopedPhotoFrame variant="square">
              <div className="w-48 h-52 sm:w-52 sm:h-56 bg-[#FAF6F0]">
                {settings.envelopePhoto ? (
                  <ResilientImage
                    src={settings.envelopePhoto}
                    alt={settings.celebrantName}
                    fallbackLabel={settings.celebrantName}
                    className={`w-full h-full object-cover transition-all ${
                      settings.envelopePhotoGrayscale ? 'grayscale contrast-115' : ''
                    }`}
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-[#7C1D1D]/50 p-4 text-center">
                    <Camera className="w-7 h-7 mb-2" />
                    <span className="text-xs font-hand">No photo uploaded yet</span>
                  </div>
                )}
              </div>
            </ScallopedPhotoFrame>
          </div>
        </motion.div>

        {/* Bottom Crimson "Open Invitation" Button & Clean Bold Dark "Created by Aether" */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45, duration: 0.45 }}
          className="text-center space-y-5 pb-2 relative z-10"
        >
          <button
            type="button"
            onClick={onOpenInvitation}
            className="min-h-[46px] px-8 py-2.5 rounded-[12px] bg-[#7C1D1D] hover:bg-[#5E1414] active:scale-[0.98] text-white font-hand italic text-lg tracking-wide shadow-[0_6px_18px_-6px_rgba(124,29,29,0.5)] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C1D1D] focus-visible:ring-offset-2"
          >
            Open Invitation
          </button>

          <p className="text-sm font-bold text-[#1E1A19] tracking-tight">
            Created by Aether
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
}
