export type RsvpStatus = 'attending' | 'declined';

export type BuiltInMelodyId = 'music-box' | 'warm-celesta' | 'dreamy-waltz';

export type MusicSourceMode = 'youtube' | 'builtin' | 'custom';

export interface EventTimelineItem {
  id: string;
  time: string;
  title: string;
  description: string;
}

export interface EventSettings {
  id: string;
  celebrantName: string;
  headlinePrefix: string;
  headlineMiddle: string;
  heroHeadlineLine1: string;
  heroHeadlineLine2: string;
  ageNumber: string;
  ageSuffix: string;
  quoteText: string;
  quoteAuthor: string;
  invitationText: string;
  invitationSubtext: string;
  eventDateISO: string;
  displayDateLine: string;
  displayTime: string;
  partyHeading: string;
  venueName: string;
  venueAddress: string;
  mapQuery: string;
  storyTitle: string;
  storyParagraphs: string[];
  timeline: EventTimelineItem[];
  backgroundColor: string;
  envelopePhoto: string;
  envelopePhotoGrayscale: boolean;
  heroCutoutPhoto: string;
  heroCutoutGrayscale: boolean;
  portraitPhoto: string;
  musicThumbPhoto: string;
  galleryPhotos: string[];
  musicMode: MusicSourceMode;
  youtubeUrl: string;
  youtubeVideoId: string;
  builtInMelody: BuiltInMelodyId;
  customAudioDataUrl: string;
  customAudioName: string;
  updatedAt: string;
}

export interface RsvpRecord {
  id: string;
  eventId: string;
  guestName: string;
  normalizedName: string;
  status: RsvpStatus;
  guestCount: number;
  wish: string;
  createdAt: string;
  updatedAt: string;
}

export interface RsvpSubmissionInput {
  guestName: string;
  status: RsvpStatus;
  guestCount: number;
  wish: string;
}

export interface RsvpSummaryStats {
  totalResponses: number;
  attendingResponses: number;
  declinedResponses: number;
  totalConfirmedGuests: number;
  totalWishes: number;
}

export interface RsvpSubmitResult {
  ok: boolean;
  record?: RsvpRecord;
  error?: string;
}

export interface FirestoreMutationResult {
  ok: boolean;
  error?: string;
}

