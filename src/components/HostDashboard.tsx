import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  ImagePlus,
  Loader2,
  LogOut,
  Music,
  Palette,
  Play,
  RotateCcw,
  Save,
  Search,
  Settings,
  Square,
  Trash2,
  Upload,
  UserCheck,
  UserX,
  Users,
  Youtube,
} from 'lucide-react';
import {
  BUILT_IN_MELODIES,
  DEFAULT_REFERENCE_BG_COLOR,
  DEFAULT_YOUTUBE_URL,
  DEFAULT_YOUTUBE_VIDEO_ID,
  computeRsvpSummary,
  formatOrdinalAge,
} from '../services/storageService';
import {
  BuiltInMelodyId,
  EventSettings,
  EventTimelineItem,
  FirestoreMutationResult,
  RsvpRecord,
} from '../types/invitation';
import { musicBoxPlayer } from '../utils/audioChimes';
import { compressImageFile, readAudioFileAsDataUrl } from '../utils/imageCompression';
import { buildYouTubeEmbedUrl, extractYouTubeVideoId } from '../utils/youtube';
import { ResilientImage } from './ResilientImage';

interface HostDashboardProps {
  settings: EventSettings;
  rsvps: RsvpRecord[];
  hostEmail: string | null;
  onBackToInvitation: () => void;
  onSignOut: () => Promise<void> | void;
  onSaveSettings: (updated: EventSettings) => Promise<FirestoreMutationResult>;
  onResetSettings: () => Promise<FirestoreMutationResult>;
  onDeleteRsvp: (id: string) => Promise<FirestoreMutationResult>;
  onClearAllRsvps: () => Promise<FirestoreMutationResult>;
}

type DashboardTab = 'guests' | 'details' | 'media';
type GuestFilter = 'all' | 'attending' | 'declined';

function toLocalDateTimeInputValue(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '2027-01-25T18:00';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours(),
  )}:${pad(date.getMinutes())}`;
}

function formatDisplayDate(dateTimeLocal: string): {
  displayDateLine: string;
  displayTime: string;
} {
  const parsed = new Date(dateTimeLocal);
  if (Number.isNaN(parsed.getTime())) {
    return { displayDateLine: 'Monday, January 25, 2027', displayTime: '18:00' };
  }
  const weekdays = [
    'Sunday',
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
  ];
  const months = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    displayDateLine: `${weekdays[parsed.getDay()]}, ${months[parsed.getMonth()]} ${parsed.getDate()}, ${parsed.getFullYear()}`,
    displayTime: `${pad(parsed.getHours())}:${pad(parsed.getMinutes())}`,
  };
}

export function HostDashboard({
  settings,
  rsvps,
  hostEmail,
  onBackToInvitation,
  onSignOut,
  onSaveSettings,
  onResetSettings,
  onDeleteRsvp,
  onClearAllRsvps,
}: HostDashboardProps) {
  const [activeTab, setActiveTab] = useState<DashboardTab>('guests');
  const [guestFilter, setGuestFilter] = useState<GuestFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmClearGuests, setConfirmClearGuests] = useState(false);

  const [draft, setDraft] = useState<EventSettings>(settings);
  const [dateTimeLocal, setDateTimeLocal] = useState<string>(() =>
    toLocalDateTimeInputValue(settings.eventDateISO),
  );
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);
  const [mediaBusySlot, setMediaBusySlot] = useState<string | null>(null);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [isPreviewPlaying, setIsPreviewPlaying] = useState(false);
  const [youtubeInput, setYoutubeInput] = useState<string>(settings.youtubeUrl);
  const [youtubeError, setYoutubeError] = useState<string | null>(null);

  useEffect(() => {
    setDraft(settings);
    setDateTimeLocal(toLocalDateTimeInputValue(settings.eventDateISO));
    setYoutubeInput(settings.youtubeUrl);
  }, [settings]);

  useEffect(() => {
    return () => {
      if (isPreviewPlaying) {
        musicBoxPlayer.stop();
      }
    };
  }, [isPreviewPlaying]);

  const stats = useMemo(() => computeRsvpSummary(rsvps), [rsvps]);

  const filteredRsvps = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rsvps.filter((item) => {
      if (guestFilter !== 'all' && item.status !== guestFilter) return false;
      if (!q) return true;
      return (
        item.guestName.toLowerCase().includes(q) ||
        item.wish.toLowerCase().includes(q)
      );
    });
  }, [rsvps, guestFilter, searchQuery]);

  const handleDateTimeChange = (value: string) => {
    setDateTimeLocal(value);
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) {
      const formatted = formatDisplayDate(value);
      setDraft((prev) => ({
        ...prev,
        eventDateISO: parsed.toISOString(),
        displayDateLine: formatted.displayDateLine,
        displayTime: formatted.displayTime,
      }));
    }
  };

  const handleTimelineFieldChange = (
    index: number,
    field: keyof EventTimelineItem,
    value: string,
  ) => {
    setDraft((prev) => {
      const next = [...prev.timeline];
      next[index] = { ...next[index], [field]: value };
      return { ...prev, timeline: next };
    });
  };

  const persistMediaDraft = async (nextDraft: EventSettings) => {
    setDraft(nextDraft);
    const saved = await onSaveSettings(nextDraft);
    if (!saved.ok) {
      setMediaError(saved.error || 'Could not save changes to Cloud Firestore.');
    } else {
      setMediaError(null);
    }
  };

  const handleSaveForm = async (e: FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    if (!draft.celebrantName.trim()) {
      setSaveMessage({
        type: 'error',
        text: 'Celebrant name is required.',
      });
      return;
    }

    setIsSaving(true);
    setSaveMessage(null);
    try {
      const res = await onSaveSettings(draft);
      if (res.ok) {
        setSaveMessage({
          type: 'success',
          text: 'All changes synced to Cloud Firestore across all devices.',
        });
      } else {
        setSaveMessage({
          type: 'error',
          text: res.error || 'Could not save changes.',
        });
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleImageUpload = async (
    slot:
      | 'envelopePhoto'
      | 'heroCutoutPhoto'
      | 'portraitPhoto'
      | 'musicThumbPhoto'
      | `gallery-${number}`,
    e: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setMediaError(null);
    setMediaBusySlot(slot);

    try {
      const compressed = await compressImageFile(file, 680, 0.74);
      if (!compressed.ok || !compressed.dataUrl) {
        setMediaError(compressed.error || 'Failed to process image.');
        return;
      }

      const dataUrl = compressed.dataUrl;
      let nextDraft: EventSettings;

      if (slot.startsWith('gallery-')) {
        const idx = Number(slot.split('-')[1]);
        const nextGallery = [
          draft.galleryPhotos[0] || '',
          draft.galleryPhotos[1] || '',
          draft.galleryPhotos[2] || '',
        ];
        nextGallery[idx] = dataUrl;
        nextDraft = { ...draft, galleryPhotos: nextGallery };
      } else if (slot === 'envelopePhoto') {
        nextDraft = { ...draft, envelopePhoto: dataUrl };
      } else if (slot === 'heroCutoutPhoto') {
        nextDraft = { ...draft, heroCutoutPhoto: dataUrl };
      } else if (slot === 'portraitPhoto') {
        nextDraft = { ...draft, portraitPhoto: dataUrl };
      } else {
        nextDraft = { ...draft, musicThumbPhoto: dataUrl };
      }

      await persistMediaDraft(nextDraft);
    } finally {
      setMediaBusySlot(null);
    }
  };

  const handleClearImage = async (
    slot:
      | 'envelopePhoto'
      | 'heroCutoutPhoto'
      | 'portraitPhoto'
      | 'musicThumbPhoto'
      | `gallery-${number}`,
  ) => {
    let nextDraft: EventSettings;
    if (slot.startsWith('gallery-')) {
      const idx = Number(slot.split('-')[1]);
      const nextGallery = [
        draft.galleryPhotos[0] || '',
        draft.galleryPhotos[1] || '',
        draft.galleryPhotos[2] || '',
      ];
      nextGallery[idx] = '';
      nextDraft = { ...draft, galleryPhotos: nextGallery };
    } else if (slot === 'envelopePhoto') {
      nextDraft = { ...draft, envelopePhoto: '' };
    } else if (slot === 'heroCutoutPhoto') {
      nextDraft = { ...draft, heroCutoutPhoto: '' };
    } else if (slot === 'portraitPhoto') {
      nextDraft = { ...draft, portraitPhoto: '' };
    } else {
      nextDraft = { ...draft, musicThumbPhoto: '' };
    }
    await persistMediaDraft(nextDraft);
  };

  const handleAudioUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setMediaError(null);
    setMediaBusySlot('audio');

    try {
      const res = await readAudioFileAsDataUrl(file);
      if (!res.ok || !res.dataUrl) {
        setMediaError(res.error || 'Failed to load audio file.');
        return;
      }

      const nextDraft: EventSettings = {
        ...draft,
        musicMode: 'custom',
        customAudioDataUrl: res.dataUrl,
        customAudioName: file.name.replace(/\.[^/.]+$/, ''),
      };
      await persistMediaDraft(nextDraft);
    } finally {
      setMediaBusySlot(null);
    }
  };

  const handlePreviewMusic = (mode: 'builtin' | 'custom', melodyId?: BuiltInMelodyId) => {
    if (isPreviewPlaying) {
      musicBoxPlayer.stop();
      setIsPreviewPlaying(false);
      return;
    }

    musicBoxPlayer.configure({
      mode,
      melodyId: melodyId || draft.builtInMelody,
      customSrc: draft.customAudioDataUrl,
    });
    const ok = musicBoxPlayer.start();
    setIsPreviewPlaying(ok);
  };

  const handleYoutubeInputChange = async (rawUrl: string) => {
    setYoutubeInput(rawUrl);
    const trimmed = rawUrl.trim();
    if (!trimmed) {
      setYoutubeError('Paste a YouTube video link.');
      return;
    }

    const videoId = extractYouTubeVideoId(trimmed);
    if (!videoId) {
      setYoutubeError(
        'Invalid YouTube link. Example: https://www.youtube.com/watch?v=... or https://youtu.be/...',
      );
      return;
    }

    setYoutubeError(null);
    const nextDraft: EventSettings = {
      ...draft,
      musicMode: 'youtube',
      youtubeUrl: trimmed,
      youtubeVideoId: videoId,
    };
    await persistMediaDraft(nextDraft);
  };

  const handleResetYoutubeDefault = async () => {
    setYoutubeInput(DEFAULT_YOUTUBE_URL);
    setYoutubeError(null);
    const nextDraft: EventSettings = {
      ...draft,
      musicMode: 'youtube',
      youtubeUrl: DEFAULT_YOUTUBE_URL,
      youtubeVideoId: DEFAULT_YOUTUBE_VIDEO_ID,
    };
    await persistMediaDraft(nextDraft);
  };

  const handleExportCsv = () => {
    const header = ['Full Name', 'Status', 'Guest Count', 'Wish', 'Date'];
    const rows = rsvps.map((r) => [
      `"${r.guestName.replace(/"/g, '""')}"`,
      r.status === 'attending' ? '"Attending"' : '"Not Attending"',
      String(r.guestCount),
      `"${r.wish.replace(/"/g, '""')}"`,
      `"${new Date(r.createdAt).toLocaleString()}"`,
    ]);
    const csvContent = '\uFEFF' + [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${settings.celebrantName || 'guests'}-rsvp-list.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="min-h-screen bg-[#F6ECEC] text-[#2B2523] pb-16">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#F6ECEC]/95 backdrop-blur-md border-b border-[#7C1D1D]/20">
        <div className="max-w-4xl mx-auto px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center justify-between sm:justify-start gap-3">
            <button
              type="button"
              onClick={() => {
                if (isPreviewPlaying) {
                  musicBoxPlayer.stop();
                  setIsPreviewPlaying(false);
                }
                onBackToInvitation();
              }}
              className="min-h-[40px] px-2 -ml-2 rounded-md inline-flex items-center gap-2 font-hand text-base font-semibold text-[#7C1D1D] hover:bg-[#7C1D1D]/5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Invitation</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (isPreviewPlaying) {
                  musicBoxPlayer.stop();
                  setIsPreviewPlaying(false);
                }
                void onSignOut();
              }}
              className="min-h-[36px] px-2.5 py-1 rounded-md border border-[#7C1D1D]/25 bg-white hover:bg-[#FAF6F0] text-xs font-semibold text-[#7C1D1D] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>

          <div className="grid grid-cols-3 border border-[#7C1D1D]/30 rounded-lg overflow-hidden divide-x divide-[#7C1D1D]/25 bg-white">
            <button
              type="button"
              onClick={() => setActiveTab('guests')}
              className={`min-h-[40px] px-2.5 sm:px-3.5 py-1.5 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'guests' ? 'bg-[#7C1D1D] text-white' : 'text-[#2B2523]/80'
              }`}
            >
              <Users className="w-3.5 h-3.5 shrink-0" />
              <span>Guests</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSaveMessage(null);
                setActiveTab('details');
              }}
              className={`min-h-[40px] px-2.5 sm:px-3.5 py-1.5 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'details' ? 'bg-[#7C1D1D] text-white' : 'text-[#2B2523]/80'
              }`}
            >
              <Settings className="w-3.5 h-3.5 shrink-0" />
              <span>Details</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSaveMessage(null);
                setMediaError(null);
                setActiveTab('media');
              }}
              className={`min-h-[40px] px-2.5 sm:px-3.5 py-1.5 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'media' ? 'bg-[#7C1D1D] text-white' : 'text-[#2B2523]/80'
              }`}
            >
              <Palette className="w-3.5 h-3.5 shrink-0" />
              <span>Media & Color</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 pt-7">
        {/* Heading */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <p className="text-[11px] font-bold tracking-widest text-[#7C1D1D] uppercase mb-1">
              HOST DASHBOARD
            </p>
            <h1 className="font-marker text-2xl sm:text-3xl text-[#2B2523]">
              {settings.celebrantName} · {formatOrdinalAge(settings.ageNumber)}
            </h1>
          </div>
          {hostEmail && (
            <p className="text-xs font-medium text-[#2B2523]/65">
              Signed in as {hostEmail}
            </p>
          )}
        </div>

        {/* Summary KPI Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 bg-white border border-[#7C1D1D]/25 rounded-xl divide-y sm:divide-y-0 sm:divide-x divide-[#7C1D1D]/15 mb-7 overflow-hidden">
          <div className="p-4 border-r sm:border-r-0 border-[#7C1D1D]/15">
            <p className="text-xs text-[#2B2523]/70 mb-1">Confirmed Guests</p>
            <p className="font-marker text-2xl text-[#7C1D1D] tabular-nums">
              {stats.totalConfirmedGuests}
            </p>
            <p className="text-[11px] text-[#2B2523]/55 tabular-nums">
              {stats.attendingResponses} attending
            </p>
          </div>
          <div className="p-4">
            <p className="text-xs text-[#2B2523]/70 mb-1">Not Attending</p>
            <p className="font-marker text-2xl text-[#2B2523] tabular-nums">
              {stats.declinedResponses}
            </p>
            <p className="text-[11px] text-[#2B2523]/55">Declined</p>
          </div>
          <div className="p-4 border-r sm:border-r-0 border-[#7C1D1D]/15">
            <p className="text-xs text-[#2B2523]/70 mb-1">Total Responses</p>
            <p className="font-marker text-2xl text-[#2B2523] tabular-nums">
              {stats.totalResponses}
            </p>
            <p className="text-[11px] text-[#2B2523]/55">Recorded RSVPs</p>
          </div>
          <div className="p-4">
            <p className="text-xs text-[#2B2523]/70 mb-1">Birthday Wishes</p>
            <p className="font-marker text-2xl text-[#2B2523] tabular-nums">
              {stats.totalWishes}
            </p>
            <p className="text-[11px] text-[#2B2523]/55">Messages left</p>
          </div>
        </div>

        {/* TAB 1: GUEST LIST */}
        {activeTab === 'guests' && (
          <section className="space-y-4">
            <div className="rounded-xl bg-white border border-[#7C1D1D]/20 p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    { id: 'all', label: `All (${stats.totalResponses})` },
                    { id: 'attending', label: `Attending (${stats.attendingResponses})` },
                    { id: 'declined', label: `Declined (${stats.declinedResponses})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setGuestFilter(tab.id)}
                    className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      guestFilter === tab.id
                        ? 'bg-[#7C1D1D] text-white'
                        : 'bg-[#F6ECEC] text-[#2B2523] hover:bg-[#EAE2DA]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 sm:w-52">
                  <Search className="w-4 h-4 text-[#2B2523]/45 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search guests..."
                    className="w-full min-h-[40px] pl-9 pr-3 py-1.5 rounded-lg bg-[#F6ECEC] border border-[#7C1D1D]/20 text-xs sm:text-sm focus:outline-none focus:border-[#7C1D1D]"
                  />
                </div>

                {rsvps.length > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={handleExportCsv}
                      className="min-h-[40px] px-3.5 py-1.5 rounded-lg border border-[#7C1D1D]/30 bg-white hover:bg-[#F6ECEC] text-xs font-semibold text-[#7C1D1D] inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>CSV</span>
                    </button>

                    {!confirmClearGuests ? (
                      <button
                        type="button"
                        onClick={() => setConfirmClearGuests(true)}
                        className="min-h-[40px] px-3 py-1.5 rounded-lg border border-rose-200 text-xs font-medium text-rose-700 hover:bg-rose-50 cursor-pointer"
                      >
                        Clear All
                      </button>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onClearAllRsvps();
                            setConfirmClearGuests(false);
                          }}
                          className="min-h-[40px] px-3 py-1.5 rounded-lg bg-rose-700 text-white text-xs font-semibold cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmClearGuests(false)}
                          className="min-h-[40px] px-2.5 py-1.5 rounded-lg border border-[#2B2523]/20 text-xs cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>

            {rsvps.length === 0 ? (
              <div className="rounded-xl bg-white border border-[#7C1D1D]/20 p-8 sm:p-12 text-center">
                <Users className="w-9 h-9 text-[#7C1D1D]/60 mx-auto mb-3" />
                <h2 className="font-marker text-lg text-[#2B2523] mb-1.5">
                  Guest List is Empty
                </h2>
                <p className="font-hand text-sm text-[#2B2523]/75 max-w-md mx-auto leading-relaxed">
                  Confirmed guest responses and birthday wishes will appear here as soon as guests submit the RSVP form.
                </p>
              </div>
            ) : filteredRsvps.length === 0 ? (
              <div className="rounded-xl bg-white border border-[#7C1D1D]/20 p-8 text-center text-sm text-[#2B2523]/70">
                No guests match the current filters.
              </div>
            ) : (
              <div className="bg-white border border-[#7C1D1D]/20 rounded-xl divide-y divide-[#7C1D1D]/12">
                {filteredRsvps.map((guest) => (
                  <div
                    key={guest.id}
                    className="p-4 flex items-start justify-between gap-3"
                  >
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-sm sm:text-base text-[#2B2523]">
                          {guest.guestName}
                        </span>
                        <span className="text-[#2B2523]/30">·</span>
                        {guest.status === 'attending' ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800">
                            <UserCheck className="w-3.5 h-3.5" />
                            <span>Attending ({guest.guestCount})</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#7C1D1D]">
                            <UserX className="w-3.5 h-3.5" />
                            <span>Not Attending</span>
                          </span>
                        )}
                      </div>

                      {guest.wish && (
                        <p className="font-hand text-sm text-[#2B2523]/80 leading-relaxed">
                          "{guest.wish}"
                        </p>
                      )}

                      <p className="text-[11px] text-[#2B2523]/45 tabular-nums">
                        {new Date(guest.createdAt).toLocaleString()}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onDeleteRsvp(guest.id)}
                      aria-label={`Remove ${guest.guestName}`}
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-[#2B2523]/15 text-[#2B2523]/55 hover:text-[#7C1D1D] hover:border-[#7C1D1D]/40 cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* TAB 2: TEXTS & SCHEDULE */}
        {activeTab === 'details' && (
          <form onSubmit={handleSaveForm} className="space-y-6">
            <div className="rounded-xl bg-white border border-[#7C1D1D]/20 p-5 space-y-4">
              <h2 className="font-marker text-lg text-[#7C1D1D] pb-2 border-b border-[#7C1D1D]/15">
                Celebrant & Date
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#2B2523]/80 mb-1">
                    Celebrant Name
                  </label>
                  <input
                    type="text"
                    value={draft.celebrantName}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, celebrantName: e.target.value }))
                    }
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-[#F6ECEC] border border-[#7C1D1D]/20 text-sm focus:outline-none focus:border-[#7C1D1D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2B2523]/80 mb-1">
                    Age Number (e.g. 17, 25)
                  </label>
                  <input
                    type="text"
                    value={draft.ageNumber}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, ageNumber: e.target.value }))
                    }
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-[#F6ECEC] border border-[#7C1D1D]/20 text-sm tabular-nums focus:outline-none focus:border-[#7C1D1D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2B2523]/80 mb-1">
                    Cover Line 1 (e.g. THIS KID)
                  </label>
                  <input
                    type="text"
                    value={draft.headlinePrefix}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, headlinePrefix: e.target.value }))
                    }
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-[#F6ECEC] border border-[#7C1D1D]/20 text-sm focus:outline-none focus:border-[#7C1D1D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2B2523]/80 mb-1">
                    Section 2 Line 1 (e.g. THIS GIRL)
                  </label>
                  <input
                    type="text"
                    value={draft.heroHeadlineLine1}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, heroHeadlineLine1: e.target.value }))
                    }
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-[#F6ECEC] border border-[#7C1D1D]/20 text-sm focus:outline-none focus:border-[#7C1D1D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2B2523]/80 mb-1">
                    Event Date & Time (for countdown)
                  </label>
                  <input
                    type="datetime-local"
                    value={dateTimeLocal}
                    onChange={(e) => handleDateTimeChange(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-[#F6ECEC] border border-[#7C1D1D]/20 text-sm tabular-nums focus:outline-none focus:border-[#7C1D1D]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#2B2523]/80 mb-1">
                    Venue Name
                  </label>
                  <input
                    type="text"
                    value={draft.venueName}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, venueName: e.target.value }))
                    }
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-[#F6ECEC] border border-[#7C1D1D]/20 text-sm focus:outline-none focus:border-[#7C1D1D]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#2B2523]/80 mb-1">
                    Address (for Google/Yandex Maps)
                  </label>
                  <input
                    type="text"
                    value={draft.venueAddress}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        venueAddress: e.target.value,
                        mapQuery: e.target.value,
                      }))
                    }
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-[#F6ECEC] border border-[#7C1D1D]/20 text-sm focus:outline-none focus:border-[#7C1D1D]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2B2523]/80 mb-1">
                  Birthday Quote
                </label>
                <textarea
                  rows={2}
                  value={draft.quoteText}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, quoteText: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg bg-[#F6ECEC] border border-[#7C1D1D]/20 text-sm focus:outline-none focus:border-[#7C1D1D]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2B2523]/80 mb-1">
                  Main Invitation Message
                </label>
                <textarea
                  rows={3}
                  value={draft.invitationText}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, invitationText: e.target.value }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg bg-[#F6ECEC] border border-[#7C1D1D]/20 text-sm focus:outline-none focus:border-[#7C1D1D]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#2B2523]/80 mb-1">
                  Birthday Story (separate paragraphs with a blank line)
                </label>
                <textarea
                  rows={5}
                  value={draft.storyParagraphs.join('\n\n')}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      storyParagraphs: e.target.value
                        .split(/\n{2,}/)
                        .map((s) => s.trim())
                        .filter(Boolean),
                    }))
                  }
                  className="w-full px-3.5 py-2 rounded-lg bg-[#F6ECEC] border border-[#7C1D1D]/20 text-sm leading-relaxed focus:outline-none focus:border-[#7C1D1D]"
                />
              </div>
            </div>

            {/* Timeline */}
            <div className="rounded-xl bg-white border border-[#7C1D1D]/20 p-5 space-y-4">
              <h2 className="font-marker text-lg text-[#7C1D1D] pb-2 border-b border-[#7C1D1D]/15">
                Evening Schedule
              </h2>

              <div className="divide-y divide-[#7C1D1D]/12">
                {draft.timeline.map((step, idx) => (
                  <div key={step.id} className="py-4 first:pt-0 last:pb-0 space-y-2.5">
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-[11px] text-[#2B2523]/65 mb-1">
                          Time
                        </label>
                        <input
                          type="text"
                          value={step.time}
                          onChange={(e) =>
                            handleTimelineFieldChange(idx, 'time', e.target.value)
                          }
                          className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-[#F6ECEC] border border-[#7C1D1D]/20 text-sm tabular-nums focus:outline-none focus:border-[#7C1D1D]"
                        />
                      </div>
                      <div className="sm:col-span-3">
                        <label className="block text-[11px] text-[#2B2523]/65 mb-1">
                          Title
                        </label>
                        <input
                          type="text"
                          value={step.title}
                          onChange={(e) =>
                            handleTimelineFieldChange(idx, 'title', e.target.value)
                          }
                          className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-[#F6ECEC] border border-[#7C1D1D]/20 text-sm focus:outline-none focus:border-[#7C1D1D]"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-[11px] text-[#2B2523]/65 mb-1">
                        Description
                      </label>
                      <input
                        type="text"
                        value={step.description}
                        onChange={(e) =>
                          handleTimelineFieldChange(idx, 'description', e.target.value)
                        }
                        className="w-full min-h-[40px] px-3 py-1.5 rounded-lg bg-[#F6ECEC] border border-[#7C1D1D]/20 text-sm focus:outline-none focus:border-[#7C1D1D]"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {saveMessage && (
              <div
                role="status"
                className={`rounded-xl px-4 py-3 text-sm flex items-center gap-2 border ${
                  saveMessage.type === 'success'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-rose-50 border-rose-200 text-rose-800'
                }`}
              >
                {saveMessage.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                <span>{saveMessage.text}</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
              <button
                type="button"
                disabled={isSaving}
                onClick={async () => {
                  setIsSaving(true);
                  setSaveMessage(null);
                  try {
                    const res = await onResetSettings();
                    if (res.ok) {
                      setSaveMessage({
                        type: 'success',
                        text: 'Default settings restored in Cloud Firestore.',
                      });
                    } else {
                      setSaveMessage({
                        type: 'error',
                        text: res.error || 'Could not restore defaults.',
                      });
                    }
                  } finally {
                    setIsSaving(false);
                  }
                }}
                className="w-full sm:w-auto min-h-[44px] px-4 py-2.5 rounded-[12px] border border-[#7C1D1D]/30 bg-white text-xs font-semibold text-[#7C1D1D] inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset to Defaults</span>
              </button>

              <button
                type="submit"
                disabled={isSaving}
                className="w-full sm:w-auto min-h-[46px] px-6 py-2.5 rounded-[12px] bg-[#7C1D1D] hover:bg-[#5E1414] text-white font-hand text-base inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}

        {/* TAB 3: MEDIA, BACKGROUND COLOR & MUSIC */}
        {activeTab === 'media' && (
          <div className="space-y-6">
            {mediaError && (
              <div
                role="alert"
                className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs sm:text-sm text-rose-800"
              >
                {mediaError}
              </div>
            )}

            {/* 1. Photo Uploader */}
            <div className="rounded-xl bg-white border border-[#7C1D1D]/20 p-5 space-y-5">
              <div>
                <h2 className="font-marker text-lg text-[#7C1D1D]">
                  1. Photos & Vintage Filter
                </h2>
                <p className="text-xs text-[#2B2523]/70 mt-0.5">
                  Upload custom photos. Transparent PNG cutouts (e.g. from remove.bg) keep 100% PNG transparency.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(
                  [
                    {
                      slot: 'envelopePhoto' as const,
                      label: 'Opening Cover Photo',
                      src: draft.envelopePhoto,
                      bw: draft.envelopePhotoGrayscale,
                      bwKey: 'envelopePhotoGrayscale' as const,
                      contain: false,
                    },
                    {
                      slot: 'heroCutoutPhoto' as const,
                      label: 'First Page Cutout Photo (PNG)',
                      src: draft.heroCutoutPhoto,
                      bw: draft.heroCutoutGrayscale,
                      bwKey: 'heroCutoutGrayscale' as const,
                      contain: true,
                    },
                    {
                      slot: 'portraitPhoto' as const,
                      label: 'Main Portrait',
                      src: draft.portraitPhoto,
                      bw: false,
                      bwKey: null,
                      contain: false,
                    },
                    {
                      slot: 'musicThumbPhoto' as const,
                      label: 'Music Player Cover',
                      src: draft.musicThumbPhoto,
                      bw: false,
                      bwKey: null,
                      contain: false,
                    },
                  ] as const
                ).map((item) => (
                  <div
                    key={item.slot}
                    className="rounded-lg bg-[#F6ECEC] border border-[#7C1D1D]/20 p-3 flex flex-col gap-2.5"
                  >
                    <p className="text-xs font-semibold text-[#2B2523]">{item.label}</p>
                    <div
                      className="h-40 rounded-md overflow-hidden border border-[#7C1D1D]/15 relative"
                      style={{
                        backgroundColor: item.contain ? draft.backgroundColor : '#FFFFFF',
                      }}
                    >
                      {item.src ? (
                        <ResilientImage
                          src={item.src}
                          alt={item.label}
                          className={`w-full h-full ${
                            item.contain ? 'object-contain p-1' : 'object-cover'
                          } ${item.bw ? 'grayscale contrast-115' : ''}`}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#7C1D1D]/40 text-xs">
                          Empty
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="flex-1 min-h-[40px] px-3 py-1.5 rounded-[12px] bg-[#7C1D1D] hover:bg-[#5E1414] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer">
                        {mediaBusySlot === item.slot ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <ImagePlus className="w-3.5 h-3.5" />
                        )}
                        <span>Upload</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={(e) => handleImageUpload(item.slot, e)}
                        />
                      </label>
                      {item.src && (
                        <button
                          type="button"
                          onClick={() => handleClearImage(item.slot)}
                          aria-label={`Remove ${item.label}`}
                          className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-[12px] border border-[#7C1D1D]/25 bg-white text-[#7C1D1D] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    {item.bwKey && (
                      <button
                        type="button"
                        role="switch"
                        aria-checked={item.bw}
                        onClick={() => {
                          const bwKey = item.bwKey;
                          const next = {
                            ...draft,
                            [bwKey]: !draft[bwKey],
                          };
                          void persistMediaDraft(next);
                        }}
                        className="min-h-[38px] px-2.5 py-1.5 rounded-lg border border-[#7C1D1D]/25 bg-white hover:bg-[#FAF6F0] flex items-center justify-between gap-2 text-[11px] font-semibold text-[#2B2523] transition-colors cursor-pointer"
                      >
                        <span>B&W Vintage Filter</span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            item.bw
                              ? 'bg-[#7C1D1D] text-white'
                              : 'bg-[#EADCDC] text-[#7C1D1D]'
                          }`}
                        >
                          {item.bw ? 'B&W' : 'Color'}
                        </span>
                      </button>
                    )}
                  </div>
                ))}
              </div>

              {/* 3 Filmstrip Gallery Slots */}
              <div className="pt-2 border-t border-[#7C1D1D]/12">
                <p className="text-xs font-bold text-[#7C1D1D] mb-3">
                  3 Filmstrip Collage Photos
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {[0, 1, 2].map((idx) => {
                    const slot = `gallery-${idx}` as const;
                    const src = draft.galleryPhotos[idx] || '';
                    return (
                      <div
                        key={slot}
                        className="rounded-lg bg-[#F6ECEC] border border-[#7C1D1D]/20 p-3 flex flex-col gap-2.5"
                      >
                        <p className="text-xs font-semibold text-[#2B2523]">
                          Photo #{idx + 1}
                        </p>
                        <div className="h-32 rounded-md overflow-hidden bg-white border border-[#7C1D1D]/15">
                          {src ? (
                            <ResilientImage
                              src={src}
                              alt={`Filmstrip ${idx + 1}`}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-[#7C1D1D]/40 text-xs">
                              Empty
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <label className="flex-1 min-h-[40px] px-3 py-1.5 rounded-[12px] bg-[#7C1D1D] hover:bg-[#5E1414] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer">
                            {mediaBusySlot === slot ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <ImagePlus className="w-3.5 h-3.5" />
                            )}
                            <span>Upload</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="sr-only"
                              onChange={(e) => handleImageUpload(slot, e)}
                            />
                          </label>
                          {src && (
                            <button
                              type="button"
                              onClick={() => handleClearImage(slot)}
                              aria-label={`Remove photo ${idx + 1}`}
                              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-[12px] border border-[#7C1D1D]/25 bg-white text-[#7C1D1D] cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 2. Background Color Picker */}
            <div className="rounded-xl bg-white border border-[#7C1D1D]/20 p-5 space-y-4">
              <div>
                <h2 className="font-marker text-lg text-[#7C1D1D]">
                  2. Background Color
                </h2>
                <p className="text-xs text-[#2B2523]/70 mt-0.5">
                  Default color is soft blush-cream ({DEFAULT_REFERENCE_BG_COLOR}).
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-3 px-3 py-2 rounded-lg bg-[#F6ECEC] border border-[#7C1D1D]/25 cursor-pointer">
                  <input
                    type="color"
                    value={draft.backgroundColor}
                    onChange={(e) => {
                      const next = { ...draft, backgroundColor: e.target.value };
                      void persistMediaDraft(next);
                    }}
                    className="w-9 h-9 rounded cursor-pointer border-0 bg-transparent"
                  />
                  <span className="text-xs font-semibold tabular-nums">
                    {draft.backgroundColor.toUpperCase()}
                  </span>
                </label>

                <button
                  type="button"
                  onClick={() => {
                    const next = { ...draft, backgroundColor: DEFAULT_REFERENCE_BG_COLOR };
                    void persistMediaDraft(next);
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-[12px] border border-[#7C1D1D]/30 bg-white hover:bg-[#F6ECEC] text-xs font-semibold text-[#7C1D1D] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Default Color</span>
                </button>
              </div>
            </div>

            {/* 3. Music Selector */}
            <div className="rounded-xl bg-white border border-[#7C1D1D]/20 p-5 space-y-5">
              <div>
                <h2 className="font-marker text-lg text-[#7C1D1D]">
                  3. Background Music
                </h2>
                <p className="text-xs text-[#2B2523]/70 mt-0.5">
                  Paste any YouTube link or choose a built-in melody / custom MP3.
                </p>
              </div>

              {/* YouTube Link Option */}
              <div
                className={`rounded-xl border p-4 space-y-3 ${
                  draft.musicMode === 'youtube'
                    ? 'bg-[#7C1D1D]/5 border-[#7C1D1D]'
                    : 'bg-[#F6ECEC]/60 border-[#7C1D1D]/20'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const next: EventSettings = {
                        ...draft,
                        musicMode: 'youtube',
                      };
                      void persistMediaDraft(next);
                    }}
                    className="inline-flex items-center gap-2.5 text-left cursor-pointer"
                  >
                    <span
                      className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        draft.musicMode === 'youtube'
                          ? 'border-[#7C1D1D]'
                          : 'border-[#2B2523]/40'
                      }`}
                    >
                      {draft.musicMode === 'youtube' && (
                        <span className="w-2 h-2 rounded-full bg-[#7C1D1D]" />
                      )}
                    </span>
                    <Youtube className="w-4 h-4 text-[#7C1D1D]" />
                    <span className="text-sm font-bold text-[#2B2523]">
                      YouTube Music Link (Recommended)
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={handleResetYoutubeDefault}
                    className="min-h-[36px] px-3 py-1 rounded-md border border-[#7C1D1D]/30 bg-white hover:bg-[#F6ECEC] text-[11px] font-semibold text-[#7C1D1D] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Default Track</span>
                  </button>
                </div>

                <div>
                  <label
                    htmlFor="youtube-music-url"
                    className="block text-xs font-semibold text-[#2B2523]/80 mb-1.5"
                  >
                    Paste YouTube URL (youtube.com or youtu.be)
                  </label>
                  <input
                    id="youtube-music-url"
                    type="url"
                    value={youtubeInput}
                    onChange={(e) => handleYoutubeInputChange(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-white border border-[#7C1D1D]/25 text-xs sm:text-sm focus:outline-none focus:border-[#7C1D1D]"
                  />
                </div>

                {youtubeError ? (
                  <p role="alert" className="text-xs text-rose-700 font-medium">
                    {youtubeError}
                  </p>
                ) : draft.youtubeVideoId ? (
                  <div className="space-y-2.5 pt-1">
                    <div className="flex items-center justify-between gap-2 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                      <span className="inline-flex items-center gap-1.5 font-medium">
                        <CheckCircle2 className="w-4 h-4 shrink-0" />
                        <span>Valid link · Playback ready</span>
                      </span>
                      <span className="font-mono text-[11px] tabular-nums">
                        ID: {draft.youtubeVideoId}
                      </span>
                    </div>

                    <div className="rounded-lg overflow-hidden border border-[#7C1D1D]/25 bg-black aspect-video max-w-md">
                      <iframe
                        src={buildYouTubeEmbedUrl(draft.youtubeVideoId, {
                          autoplay: false,
                          loop: true,
                        })}
                        title="YouTube music preview"
                        allow="autoplay; encrypted-media; picture-in-picture"
                        allowFullScreen
                        className="w-full h-full border-0"
                      />
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="space-y-2.5 pt-2 border-t border-[#7C1D1D]/12">
                <p className="text-xs font-bold text-[#2B2523]/80">
                  Or choose a built-in ambient melody
                </p>
                {BUILT_IN_MELODIES.map((melody) => {
                  const selected =
                    draft.musicMode === 'builtin' && draft.builtInMelody === melody.id;
                  return (
                    <div
                      key={melody.id}
                      className={`rounded-lg border p-3 flex items-center justify-between gap-3 ${
                        selected
                          ? 'bg-[#7C1D1D]/5 border-[#7C1D1D]'
                          : 'bg-[#F6ECEC]/60 border-[#7C1D1D]/20'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          const next: EventSettings = {
                            ...draft,
                            musicMode: 'builtin',
                            builtInMelody: melody.id,
                          };
                          void persistMediaDraft(next);
                        }}
                        className="flex items-center gap-3 text-left flex-1 cursor-pointer"
                      >
                        <span
                          className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                            selected ? 'border-[#7C1D1D]' : 'border-[#2B2523]/40'
                          }`}
                        >
                          {selected && (
                            <span className="w-2 h-2 rounded-full bg-[#7C1D1D]" />
                          )}
                        </span>
                        <div>
                          <p className="text-xs sm:text-sm font-semibold text-[#2B2523]">
                            {melody.title}
                          </p>
                          <p className="text-[11px] text-[#2B2523]/65">{melody.subtitle}</p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => handlePreviewMusic('builtin', melody.id)}
                        aria-label={`Preview ${melody.title}`}
                        className="min-h-[38px] px-3 py-1.5 rounded-md border border-[#7C1D1D]/30 bg-white text-xs font-semibold text-[#7C1D1D] inline-flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        {isPreviewPlaying ? (
                          <>
                            <Square className="w-3 h-3 fill-current" />
                            <span>Stop</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3 h-3 fill-current" />
                            <span>Preview</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>

              {/* Custom MP3 Upload */}
              <div className="pt-3 border-t border-[#7C1D1D]/15 space-y-3">
                <p className="text-xs font-bold text-[#2B2523]">
                  Or upload a custom MP3 file (under 2 MB)
                </p>

                <div className="flex flex-wrap items-center gap-2.5">
                  <label className="min-h-[44px] px-4 py-2 rounded-[12px] bg-[#7C1D1D] hover:bg-[#5E1414] text-white text-xs font-semibold inline-flex items-center gap-2 cursor-pointer">
                    {mediaBusySlot === 'audio' ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                    <span>Upload MP3 File</span>
                    <input
                      type="file"
                      accept="audio/mpeg,audio/mp3,audio/*"
                      className="sr-only"
                      onChange={handleAudioUpload}
                    />
                  </label>

                  {draft.customAudioDataUrl && (
                    <div className="flex items-center gap-2 rounded-lg bg-[#F6ECEC] border border-[#7C1D1D]/25 px-3 py-2 text-xs">
                      <Music className="w-4 h-4 text-[#7C1D1D]" />
                      <span className="font-medium max-w-[160px] truncate">
                        {draft.customAudioName || 'Custom Track'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handlePreviewMusic('custom')}
                        className="px-2 py-1 rounded bg-white border border-[#7C1D1D]/25 text-[#7C1D1D] font-semibold cursor-pointer"
                      >
                        {isPreviewPlaying ? 'Stop' : 'Play'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const next: EventSettings = {
                            ...draft,
                            musicMode: 'builtin',
                            customAudioDataUrl: '',
                            customAudioName: '',
                          };
                          void persistMediaDraft(next);
                        }}
                        aria-label="Remove MP3 file"
                        className="text-rose-700 hover:text-rose-900 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
