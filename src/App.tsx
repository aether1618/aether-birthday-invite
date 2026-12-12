/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import { HostAuthModal } from './components/HostAuthModal';
import { HostDashboard } from './components/HostDashboard';
import { OpeningEnvelope } from './components/OpeningEnvelope';
import { PublicInvitationView } from './components/PublicInvitationView';
import { SparkleCelebration } from './components/SparkleCelebration';
import { auth } from './lib/firebase';
import {
  DEFAULT_EVENT_SETTINGS,
  invitationRepository,
} from './services/storageService';
import { EventSettings, RsvpRecord, RsvpSubmissionInput } from './types/invitation';
import { musicBoxPlayer } from './utils/audioChimes';

export default function App() {
  const [settings, setSettings] = useState<EventSettings>(DEFAULT_EVENT_SETTINGS);
  const [rsvps, setRsvps] = useState<RsvpRecord[]>([]);
  const [hostUser, setHostUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  const [isOpened, setIsOpened] = useState(false);
  const [showSparkles, setShowSparkles] = useState(false);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const [isHostAuthOpen, setIsHostAuthOpen] = useState(false);
  const [isHostMode, setIsHostMode] = useState(false);

  // Track Firebase Authentication state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setHostUser(user);
      setAuthReady(true);
      if (!user) {
        setIsHostMode(false);
        setRsvps([]);
      }
    });
    return unsubscribe;
  }, []);

  // Real-time Firestore listener for `birthday_settings/main` (public read)
  useEffect(() => {
    const unsubscribe = invitationRepository.subscribeToEventSettings(
      (nextSettings) => {
        setSettings(nextSettings);
      },
    );
    return unsubscribe;
  }, []);

  // Host-only real-time Firestore listener for `birthday_rsvps`
  useEffect(() => {
    if (!authReady || !hostUser) {
      setRsvps([]);
      return;
    }
    const unsubscribe = invitationRepository.subscribeToRsvps((nextRsvps) => {
      setRsvps(nextRsvps);
    });
    return unsubscribe;
  }, [authReady, hostUser]);

  // Sync audio controller when using built-in melodies or custom MP3
  useEffect(() => {
    if (settings.musicMode === 'youtube') {
      musicBoxPlayer.stop();
    } else {
      musicBoxPlayer.configure({
        mode: settings.musicMode,
        melodyId: settings.builtInMelody,
        customSrc: settings.customAudioDataUrl,
      });
    }
  }, [settings.musicMode, settings.builtInMelody, settings.customAudioDataUrl]);

  // Sync document title
  useEffect(() => {
    document.title = `${settings.celebrantName} · Birthday Invitation`;
  }, [settings.celebrantName]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      musicBoxPlayer.stop();
    };
  }, []);

  const handleOpenInvitation = useCallback(() => {
    setIsOpened(true);
    setShowSparkles(true);

    if (settings.musicMode === 'youtube') {
      musicBoxPlayer.stop();
      setIsMusicPlaying(Boolean(settings.youtubeVideoId));
      return;
    }

    musicBoxPlayer.configure({
      mode: settings.musicMode,
      melodyId: settings.builtInMelody,
      customSrc: settings.customAudioDataUrl,
    });
    const started = musicBoxPlayer.start();
    setIsMusicPlaying(started);
  }, [
    settings.musicMode,
    settings.youtubeVideoId,
    settings.builtInMelody,
    settings.customAudioDataUrl,
  ]);

  const handleToggleMusic = useCallback(() => {
    if (settings.musicMode === 'youtube') {
      setIsMusicPlaying((prev) => !prev);
      return;
    }
    const playing = musicBoxPlayer.toggle();
    setIsMusicPlaying(playing);
  }, [settings.musicMode]);

  const handleOpenHostAuth = useCallback(() => {
    if (auth.currentUser) {
      musicBoxPlayer.stop();
      setIsMusicPlaying(false);
      setIsHostMode(true);
      return;
    }
    setIsHostAuthOpen(true);
  }, []);

  const handleSignOutHost = useCallback(async () => {
    await signOut(auth);
    setIsHostMode(false);
    setRsvps([]);
  }, []);

  const handleSubmitRsvp = useCallback(
    async (input: RsvpSubmissionInput) => {
      return invitationRepository.submitRsvp(input, settings.id);
    },
    [settings.id],
  );

  const handleSaveSettings = useCallback(async (updated: EventSettings) => {
    return invitationRepository.saveEventSettings(updated);
  }, []);

  const handleResetSettings = useCallback(async () => {
    const res = await invitationRepository.resetEventSettings();
    return { ok: res.ok, error: res.error };
  }, []);

  const handleDeleteRsvp = useCallback(async (id: string) => {
    return invitationRepository.deleteRsvp(id);
  }, []);

  const handleClearAllRsvps = useCallback(async () => {
    const ids = rsvps.map((r) => r.id);
    return invitationRepository.clearAllRsvps(ids);
  }, [rsvps]);

  return (
    <>
      <SparkleCelebration
        active={showSparkles}
        onComplete={() => setShowSparkles(false)}
      />

      {isHostMode && hostUser ? (
        <HostDashboard
          settings={settings}
          rsvps={rsvps}
          hostEmail={hostUser.email}
          onBackToInvitation={() => setIsHostMode(false)}
          onSignOut={handleSignOutHost}
          onSaveSettings={handleSaveSettings}
          onResetSettings={handleResetSettings}
          onDeleteRsvp={handleDeleteRsvp}
          onClearAllRsvps={handleClearAllRsvps}
        />
      ) : !isOpened ? (
        <OpeningEnvelope
          settings={settings}
          onOpenInvitation={handleOpenInvitation}
          onOpenHostAuth={handleOpenHostAuth}
        />
      ) : (
        <PublicInvitationView
          settings={settings}
          rsvps={rsvps}
          isHostAuthenticated={Boolean(hostUser)}
          isMusicPlaying={isMusicPlaying}
          onToggleMusic={handleToggleMusic}
          onSubmitRsvp={handleSubmitRsvp}
          onOpenHostAuth={handleOpenHostAuth}
        />
      )}

      <HostAuthModal
        isOpen={isHostAuthOpen}
        onClose={() => setIsHostAuthOpen(false)}
        onSuccess={() => {
          setIsHostAuthOpen(false);
          musicBoxPlayer.stop();
          setIsMusicPlaying(false);
          setIsHostMode(true);
        }}
      />
    </>
  );
}
