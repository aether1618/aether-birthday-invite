import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  type Unsubscribe,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  BuiltInMelodyId,
  EventSettings,
  EventTimelineItem,
  FirestoreMutationResult,
  MusicSourceMode,
  RsvpRecord,
  RsvpSubmissionInput,
  RsvpSubmitResult,
  RsvpSummaryStats,
} from '../types/invitation';
import { extractYouTubeVideoId } from '../utils/youtube';

export const FIRESTORE_PATHS = {
  SETTINGS_COLLECTION: 'birthday_settings',
  SETTINGS_DOC_ID: 'main',
  SETTINGS_DOC_PATH: 'birthday_settings/main',
  RSVPS_COLLECTION: 'birthday_rsvps',
} as const;

export const DEFAULT_REFERENCE_BG_COLOR = '#F6ECEC';
export const DEFAULT_YOUTUBE_URL = 'https://www.youtube.com/watch?v=wJiFLSJzMjo';
export const DEFAULT_YOUTUBE_VIDEO_ID = 'wJiFLSJzMjo';

const MAX_FIRESTORE_DOC_BYTES = 960_000;

export const BUILT_IN_MELODIES: Array<{
  id: BuiltInMelodyId;
  title: string;
  subtitle: string;
}> = [
  {
    id: 'music-box',
    title: 'Gentle Celebration Chimes',
    subtitle: 'Soft music box melody',
  },
  {
    id: 'warm-celesta',
    title: 'Warm Evening Chords',
    subtitle: 'Delicate celesta harmony',
  },
  {
    id: 'dreamy-waltz',
    title: 'Dreamy Birthday Waltz',
    subtitle: 'Light festive rhythm',
  },
];

export function formatOrdinalAge(ageStr: string): string {
  const clean = ageStr.trim();
  const num = Number.parseInt(clean, 10);
  if (Number.isNaN(num)) return clean.toUpperCase();
  const mod100 = num % 100;
  if (mod100 >= 11 && mod100 <= 13) return `${num}TH`;
  switch (num % 10) {
    case 1:
      return `${num}ST`;
    case 2:
      return `${num}ND`;
    case 3:
      return `${num}RD`;
    default:
      return `${num}TH`;
  }
}

export const DEFAULT_EVENT_SETTINGS: EventSettings = {
  id: 'mariam-birthday-ref-2027',
  celebrantName: 'Mariam',
  headlinePrefix: 'THIS KID',
  headlineMiddle: 'IS TURNING',
  heroHeadlineLine1: 'THIS GIRL',
  heroHeadlineLine2: 'IS TURNING',
  ageNumber: '17',
  ageSuffix: 'TH',
  quoteText:
    '"Having a birthday is like reaching a higher peak on a mountain. Pause to admire the view; reflect on how far you have come."',
  quoteAuthor: 'Richelle E. Goodrich',
  invitationText:
    'With heartfelt gratitude, I would be truly honored to have you join me in celebrating my birthday. Your presence would mean so much to me and make this special day even more memorable.',
  invitationSubtext: 'Thank you for your time and kind attention.',
  eventDateISO: '2027-01-25T18:00:00+04:00',
  displayDateLine: 'Monday, January 25, 2027',
  displayTime: '18:00',
  partyHeading: 'Intimate Birthday Party',
  venueName: 'CASCADE ROYAL BISTRO',
  venueAddress: '3 Tamanyan St, Cascade, Yerevan',
  mapQuery: 'Cascade Complex, Tamanyan St 3, Yerevan, Armenia',
  storyTitle: 'Birthday Story',
  storyParagraphs: [
    'Turning older feels so surreal yet wonderfully exciting. Growing up has been such a rollercoaster — exciting, sweet, confusing, beautiful, and sometimes exhausting all at once. Through every season, having people beside me made every moment shine brighter.',
    'I think one of the biggest blessings in life is having friends and family who make everyday days feel lighter. Thank you for being part of my happiest memories, for listening to my random thoughts, and for making ordinary moments feel special.',
    'Thank you for growing up with me. Thank you for being part of my story.',
  ],
  timeline: [
    {
      id: 't1',
      time: '18:00',
      title: 'Welcome Drinks & Reception',
      description: 'Warm hugs, welcome drinks, and Polaroid photo corner.',
    },
    {
      id: 't2',
      time: '19:30',
      title: 'Dinner & Acoustic Music',
      description: 'Intimate table gathering, toasts, and cozy melodies.',
    },
    {
      id: 't3',
      time: '21:30',
      title: 'Birthday Cake & Wishes',
      description: 'Blowing out the candles, cake cutting, and evening dancing.',
    },
  ],
  backgroundColor: DEFAULT_REFERENCE_BG_COLOR,
  envelopePhoto: '/src/assets/images/memory_evening_toast_1797054778499.jpg',
  envelopePhotoGrayscale: true,
  heroCutoutPhoto: '/src/assets/images/hero_celebration_floral_1797054778164.jpg',
  heroCutoutGrayscale: true,
  portraitPhoto: '/src/assets/images/hero_celebration_floral_1797054778164.jpg',
  musicThumbPhoto: '/src/assets/images/memory_birthday_cake_1797054778808.jpg',
  galleryPhotos: [
    '/src/assets/images/memory_birthday_cake_1797054778808.jpg',
    '/src/assets/images/memory_evening_toast_1797054778499.jpg',
    '/src/assets/images/memory_floral_table_1797054778731.jpg',
  ],
  musicMode: 'youtube',
  youtubeUrl: DEFAULT_YOUTUBE_URL,
  youtubeVideoId: DEFAULT_YOUTUBE_VIDEO_ID,
  builtInMelody: 'music-box',
  customAudioDataUrl: '',
  customAudioName: '',
  updatedAt: new Date().toISOString(),
};

export function normalizeGuestName(name: string): string {
  return name.trim().replace(/\s+/g, ' ').toLowerCase();
}

function isValidTimelineItem(item: unknown): item is EventTimelineItem {
  if (!item || typeof item !== 'object') return false;
  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.time === 'string' &&
    typeof candidate.title === 'string'
  );
}

export function sanitizeEventSettings(raw: unknown): EventSettings | null {
  if (!raw || typeof raw !== 'object') return null;
  const data = raw as Partial<EventSettings>;

  const validDate =
    typeof data.eventDateISO === 'string' && !Number.isNaN(new Date(data.eventDateISO).getTime())
      ? data.eventDateISO
      : DEFAULT_EVENT_SETTINGS.eventDateISO;

  const timeline =
    Array.isArray(data.timeline) && data.timeline.length > 0 && data.timeline.every(isValidTimelineItem)
      ? data.timeline
      : DEFAULT_EVENT_SETTINGS.timeline;

  const storyParagraphs =
    Array.isArray(data.storyParagraphs) && data.storyParagraphs.length > 0
      ? data.storyParagraphs.filter((p): p is string => typeof p === 'string')
      : DEFAULT_EVENT_SETTINGS.storyParagraphs;

  const galleryPhotos =
    Array.isArray(data.galleryPhotos)
      ? data.galleryPhotos.filter((p): p is string => typeof p === 'string').slice(0, 3)
      : DEFAULT_EVENT_SETTINGS.galleryPhotos;

  const validMelody: BuiltInMelodyId =
    data.builtInMelody === 'music-box' ||
    data.builtInMelody === 'warm-celesta' ||
    data.builtInMelody === 'dreamy-waltz'
      ? data.builtInMelody
      : 'music-box';

  const rawYoutubeUrl =
    typeof data.youtubeUrl === 'string' && data.youtubeUrl.trim()
      ? data.youtubeUrl.trim()
      : DEFAULT_YOUTUBE_URL;
  const extractedYoutubeId =
    extractYouTubeVideoId(rawYoutubeUrl) ||
    (typeof data.youtubeVideoId === 'string' && extractYouTubeVideoId(data.youtubeVideoId)) ||
    DEFAULT_YOUTUBE_VIDEO_ID;

  let resolvedMusicMode: MusicSourceMode = 'youtube';
  if (data.musicMode === 'custom' && data.customAudioDataUrl) {
    resolvedMusicMode = 'custom';
  } else if (data.musicMode === 'builtin') {
    resolvedMusicMode = 'builtin';
  } else if (data.musicMode === 'youtube' && extractedYoutubeId) {
    resolvedMusicMode = 'youtube';
  }

  return {
    id: typeof data.id === 'string' && data.id.trim() ? data.id : DEFAULT_EVENT_SETTINGS.id,
    celebrantName:
      typeof data.celebrantName === 'string' && data.celebrantName.trim()
        ? data.celebrantName
        : DEFAULT_EVENT_SETTINGS.celebrantName,
    headlinePrefix:
      typeof data.headlinePrefix === 'string' && data.headlinePrefix.trim()
        ? data.headlinePrefix
        : DEFAULT_EVENT_SETTINGS.headlinePrefix,
    headlineMiddle:
      typeof data.headlineMiddle === 'string' && data.headlineMiddle.trim()
        ? data.headlineMiddle
        : DEFAULT_EVENT_SETTINGS.headlineMiddle,
    heroHeadlineLine1:
      typeof data.heroHeadlineLine1 === 'string' && data.heroHeadlineLine1.trim()
        ? data.heroHeadlineLine1
        : DEFAULT_EVENT_SETTINGS.heroHeadlineLine1,
    heroHeadlineLine2:
      typeof data.heroHeadlineLine2 === 'string' && data.heroHeadlineLine2.trim()
        ? data.heroHeadlineLine2
        : DEFAULT_EVENT_SETTINGS.heroHeadlineLine2,
    ageNumber:
      typeof data.ageNumber === 'string' && data.ageNumber.trim()
        ? data.ageNumber
        : DEFAULT_EVENT_SETTINGS.ageNumber,
    ageSuffix:
      typeof data.ageSuffix === 'string'
        ? data.ageSuffix
        : DEFAULT_EVENT_SETTINGS.ageSuffix,
    quoteText:
      typeof data.quoteText === 'string'
        ? data.quoteText
        : DEFAULT_EVENT_SETTINGS.quoteText,
    quoteAuthor:
      typeof data.quoteAuthor === 'string'
        ? data.quoteAuthor
        : DEFAULT_EVENT_SETTINGS.quoteAuthor,
    invitationText:
      typeof data.invitationText === 'string' && data.invitationText.trim()
        ? data.invitationText
        : DEFAULT_EVENT_SETTINGS.invitationText,
    invitationSubtext:
      typeof data.invitationSubtext === 'string'
        ? data.invitationSubtext
        : DEFAULT_EVENT_SETTINGS.invitationSubtext,
    eventDateISO: validDate,
    displayDateLine:
      typeof data.displayDateLine === 'string' && data.displayDateLine.trim()
        ? data.displayDateLine
        : DEFAULT_EVENT_SETTINGS.displayDateLine,
    displayTime:
      typeof data.displayTime === 'string' && data.displayTime.trim()
        ? data.displayTime
        : DEFAULT_EVENT_SETTINGS.displayTime,
    partyHeading:
      typeof data.partyHeading === 'string' && data.partyHeading.trim()
        ? data.partyHeading
        : DEFAULT_EVENT_SETTINGS.partyHeading,
    venueName:
      typeof data.venueName === 'string' && data.venueName.trim()
        ? data.venueName
        : DEFAULT_EVENT_SETTINGS.venueName,
    venueAddress:
      typeof data.venueAddress === 'string' && data.venueAddress.trim()
        ? data.venueAddress
        : DEFAULT_EVENT_SETTINGS.venueAddress,
    mapQuery:
      typeof data.mapQuery === 'string' && data.mapQuery.trim()
        ? data.mapQuery
        : DEFAULT_EVENT_SETTINGS.mapQuery,
    storyTitle:
      typeof data.storyTitle === 'string' && data.storyTitle.trim()
        ? data.storyTitle
        : DEFAULT_EVENT_SETTINGS.storyTitle,
    storyParagraphs:
      storyParagraphs.length > 0 ? storyParagraphs : DEFAULT_EVENT_SETTINGS.storyParagraphs,
    timeline,
    backgroundColor:
      typeof data.backgroundColor === 'string' && /^#[0-9A-Fa-f]{6}$/.test(data.backgroundColor)
        ? data.backgroundColor
        : DEFAULT_REFERENCE_BG_COLOR,
    envelopePhoto:
      typeof data.envelopePhoto === 'string'
        ? data.envelopePhoto
        : DEFAULT_EVENT_SETTINGS.envelopePhoto,
    envelopePhotoGrayscale:
      typeof data.envelopePhotoGrayscale === 'boolean' ? data.envelopePhotoGrayscale : true,
    heroCutoutPhoto:
      typeof data.heroCutoutPhoto === 'string'
        ? data.heroCutoutPhoto
        : DEFAULT_EVENT_SETTINGS.heroCutoutPhoto,
    heroCutoutGrayscale:
      typeof data.heroCutoutGrayscale === 'boolean' ? data.heroCutoutGrayscale : true,
    portraitPhoto:
      typeof data.portraitPhoto === 'string'
        ? data.portraitPhoto
        : DEFAULT_EVENT_SETTINGS.portraitPhoto,
    musicThumbPhoto:
      typeof data.musicThumbPhoto === 'string'
        ? data.musicThumbPhoto
        : DEFAULT_EVENT_SETTINGS.musicThumbPhoto,
    galleryPhotos,
    musicMode: resolvedMusicMode,
    youtubeUrl: rawYoutubeUrl,
    youtubeVideoId: extractedYoutubeId,
    builtInMelody: validMelody,
    customAudioDataUrl:
      typeof data.customAudioDataUrl === 'string' ? data.customAudioDataUrl : '',
    customAudioName:
      typeof data.customAudioName === 'string' ? data.customAudioName : '',
    updatedAt:
      typeof data.updatedAt === 'string' ? data.updatedAt : DEFAULT_EVENT_SETTINGS.updatedAt,
  };
}

export function computeRsvpSummary(rsvps: RsvpRecord[]): RsvpSummaryStats {
  let attendingResponses = 0;
  let declinedResponses = 0;
  let totalConfirmedGuests = 0;
  let totalWishes = 0;

  for (const rsvp of rsvps) {
    if (rsvp.status === 'attending') {
      attendingResponses += 1;
      totalConfirmedGuests += Math.max(1, rsvp.guestCount || 1);
    } else {
      declinedResponses += 1;
    }
    if (rsvp.wish.trim().length > 0) {
      totalWishes += 1;
    }
  }

  return {
    totalResponses: rsvps.length,
    attendingResponses,
    declinedResponses,
    totalConfirmedGuests,
    totalWishes,
  };
}

function formatFirestoreFailure(error: unknown, fallback: string): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';
  if (code === 'permission-denied') {
    return 'Missing or insufficient Firestore permissions. Verify your Host login and Firestore security rules.';
  }
  if (code === 'resource-exhausted') {
    return 'Firestore quota or document size limit exceeded.';
  }
  if (code === 'unavailable') {
    return 'Unable to reach Cloud Firestore right now. Check your internet connection.';
  }
  return fallback;
}

class FirestoreInvitationRepository {
  private settingsRef() {
    return doc(db, FIRESTORE_PATHS.SETTINGS_COLLECTION, FIRESTORE_PATHS.SETTINGS_DOC_ID);
  }

  private rsvpsColRef() {
    return collection(db, FIRESTORE_PATHS.RSVPS_COLLECTION);
  }

  /**
   * Real-time subscription to `birthday_settings/main` (public read, host-only write).
   */
  subscribeToEventSettings(
    onUpdate: (settings: EventSettings) => void,
    onError?: (message: string) => void,
  ): Unsubscribe {
    const ref = this.settingsRef();
    return onSnapshot(
      ref,
      (snapshot) => {
        if (!snapshot.exists()) {
          onUpdate(DEFAULT_EVENT_SETTINGS);
          return;
        }
        const sanitized = sanitizeEventSettings(snapshot.data());
        onUpdate(sanitized ?? DEFAULT_EVENT_SETTINGS);
      },
      (error) => {
        onError?.(formatFirestoreFailure(error, 'Could not load invitation settings from Firestore.'));
        try {
          handleFirestoreError(error, OperationType.GET, FIRESTORE_PATHS.SETTINGS_DOC_PATH);
        } catch {
          // Structured error logged via handleFirestoreError
        }
      },
    );
  }

  /**
   * Host-only real-time subscription to `birthday_rsvps` (never subscribed when unauthenticated).
   */
  subscribeToRsvps(
    onUpdate: (rsvps: RsvpRecord[]) => void,
    onError?: (message: string) => void,
  ): Unsubscribe {
    const q = query(
      this.rsvpsColRef(),
      orderBy('createdAt', 'desc'),
      limit(200),
    );
    return onSnapshot(
      q,
      (snapshot) => {
        const records: RsvpRecord[] = [];
        snapshot.forEach((docSnap) => {
          const candidate = docSnap.data() as Partial<RsvpRecord>;
          if (
            typeof candidate.guestName !== 'string' ||
            !candidate.guestName.trim() ||
            (candidate.status !== 'attending' && candidate.status !== 'declined')
          ) {
            return;
          }
          records.push({
            id: docSnap.id,
            eventId:
              typeof candidate.eventId === 'string'
                ? candidate.eventId
                : DEFAULT_EVENT_SETTINGS.id,
            guestName: candidate.guestName.trim(),
            normalizedName:
              typeof candidate.normalizedName === 'string' && candidate.normalizedName
                ? candidate.normalizedName
                : normalizeGuestName(candidate.guestName),
            status: candidate.status,
            guestCount:
              candidate.status === 'attending'
                ? Math.min(5, Math.max(1, Number(candidate.guestCount) || 1))
                : 0,
            wish: typeof candidate.wish === 'string' ? candidate.wish.trim() : '',
            createdAt:
              typeof candidate.createdAt === 'string'
                ? candidate.createdAt
                : new Date().toISOString(),
            updatedAt:
              typeof candidate.updatedAt === 'string'
                ? candidate.updatedAt
                : new Date().toISOString(),
          });
        });
        onUpdate(records);
      },
      (error) => {
        onError?.(formatFirestoreFailure(error, 'Could not load guest RSVPs.'));
        try {
          handleFirestoreError(error, OperationType.LIST, FIRESTORE_PATHS.RSVPS_COLLECTION);
        } catch {
          // Structured error logged via handleFirestoreError
        }
      },
    );
  }

  async saveEventSettings(settings: EventSettings): Promise<FirestoreMutationResult> {
    if (!auth.currentUser) {
      return { ok: false, error: 'Host authentication is required to save changes.' };
    }

    const toSave: EventSettings = {
      ...settings,
      updatedAt: new Date().toISOString(),
    };

    const estimatedBytes = new Blob([JSON.stringify(toSave)]).size;
    if (estimatedBytes > MAX_FIRESTORE_DOC_BYTES) {
      return {
        ok: false,
        error:
          'Combined image/audio payload exceeds Cloud Firestore 1 MB document limit. Please use smaller images or clear unused slots.',
      };
    }

    const ref = this.settingsRef();
    try {
      await updateDoc(ref, { ...toSave });
      return { ok: true };
    } catch (error) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: unknown }).code)
          : '';
      if (code === 'not-found') {
        try {
          await setDoc(ref, toSave, { merge: true });
          return { ok: true };
        } catch (setError) {
          try {
            handleFirestoreError(setError, OperationType.WRITE, FIRESTORE_PATHS.SETTINGS_DOC_PATH);
          } catch {
            // Logged
          }
          return {
            ok: false,
            error: formatFirestoreFailure(setError, 'Failed to create invitation settings in Firestore.'),
          };
        }
      }

      try {
        handleFirestoreError(error, OperationType.UPDATE, FIRESTORE_PATHS.SETTINGS_DOC_PATH);
      } catch {
        // Logged
      }
      return {
        ok: false,
        error: formatFirestoreFailure(error, 'Failed to save changes to Cloud Firestore.'),
      };
    }
  }

  async resetEventSettings(): Promise<{
    ok: boolean;
    data?: EventSettings;
    error?: string;
  }> {
    if (!auth.currentUser) {
      return { ok: false, error: 'Host authentication is required to reset settings.' };
    }

    const defaultsPayload: EventSettings = {
      ...DEFAULT_EVENT_SETTINGS,
      updatedAt: new Date().toISOString(),
    };

    try {
      await setDoc(this.settingsRef(), defaultsPayload);
      return { ok: true, data: defaultsPayload };
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.WRITE, FIRESTORE_PATHS.SETTINGS_DOC_PATH);
      } catch {
        // Logged
      }
      return {
        ok: false,
        error: formatFirestoreFailure(error, 'Failed to reset invitation settings.'),
      };
    }
  }

  /**
   * Public guest RSVP submission to `birthday_rsvps` (no login required).
   */
  async submitRsvp(input: RsvpSubmissionInput, eventId: string): Promise<RsvpSubmitResult> {
    const cleanName = input.guestName.trim().replace(/\s+/g, ' ');
    if (cleanName.length < 2 || cleanName.length > 100) {
      return {
        ok: false,
        error: 'Please enter your full name (2–100 characters).',
      };
    }

    const cleanWish = input.wish.trim().slice(0, 600);
    const now = new Date().toISOString();
    const payload = {
      eventId: eventId || DEFAULT_EVENT_SETTINGS.id,
      guestName: cleanName,
      normalizedName: normalizeGuestName(cleanName),
      status: input.status,
      guestCount: input.status === 'attending' ? Math.min(5, Math.max(1, input.guestCount || 1)) : 0,
      wish: cleanWish,
      createdAt: now,
      updatedAt: now,
    };

    try {
      const createdRef = await addDoc(this.rsvpsColRef(), payload);
      return {
        ok: true,
        record: {
          id: createdRef.id,
          ...payload,
        },
      };
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.CREATE, FIRESTORE_PATHS.RSVPS_COLLECTION);
      } catch {
        // Logged
      }
      return {
        ok: false,
        error: formatFirestoreFailure(error, 'Could not submit your RSVP to Cloud Firestore.'),
      };
    }
  }

  async deleteRsvp(id: string): Promise<FirestoreMutationResult> {
    if (!auth.currentUser) {
      return { ok: false, error: 'Host authentication is required.' };
    }
    try {
      await deleteDoc(doc(db, FIRESTORE_PATHS.RSVPS_COLLECTION, id));
      return { ok: true };
    } catch (error) {
      try {
        handleFirestoreError(
          error,
          OperationType.DELETE,
          `${FIRESTORE_PATHS.RSVPS_COLLECTION}/${id}`,
        );
      } catch {
        // Logged
      }
      return {
        ok: false,
        error: formatFirestoreFailure(error, 'Failed to delete guest response.'),
      };
    }
  }

  async clearAllRsvps(ids: string[]): Promise<FirestoreMutationResult> {
    if (!auth.currentUser) {
      return { ok: false, error: 'Host authentication is required.' };
    }
    try {
      await Promise.all(
        ids.map((id) => deleteDoc(doc(db, FIRESTORE_PATHS.RSVPS_COLLECTION, id))),
      );
      return { ok: true };
    } catch (error) {
      try {
        handleFirestoreError(error, OperationType.DELETE, FIRESTORE_PATHS.RSVPS_COLLECTION);
      } catch {
        // Logged
      }
      return {
        ok: false,
        error: formatFirestoreFailure(error, 'Failed to clear guest responses.'),
      };
    }
  }
}

export const invitationRepository = new FirestoreInvitationRepository();
