import { useEffect, useMemo, useRef } from 'react';
import { buildYouTubeEmbedUrl, sendYouTubeCommand } from '../utils/youtube';

interface YouTubeBackgroundPlayerProps {
  videoId: string;
  isPlaying: boolean;
}

/**
 * Hidden/minimized responsive YouTube embed player that autoplays when the user
 * clicks "Open Invitation" and responds to Mute/Unmute & Play/Pause controls.
 * Uses 1x1 transparent framing (not display:none) so mobile browsers allow audio.
 */
export function YouTubeBackgroundPlayer({
  videoId,
  isPlaying,
}: YouTubeBackgroundPlayerProps) {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);

  // Initial mount URL starts with autoplay=1 & mute=0 right after user's click gesture
  const embedSrc = useMemo(
    () =>
      buildYouTubeEmbedUrl(videoId, {
        autoplay: true,
        loop: true,
        muted: false,
      }),
    [videoId],
  );

  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;

    if (isPlaying) {
      sendYouTubeCommand(iframe, 'unMute');
      sendYouTubeCommand(iframe, 'playVideo');
    } else {
      sendYouTubeCommand(iframe, 'mute');
      sendYouTubeCommand(iframe, 'pauseVideo');
    }
  }, [isPlaying]);

  if (!videoId) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed bottom-0 right-0 w-px h-px opacity-0 pointer-events-none overflow-hidden"
    >
      <iframe
        ref={iframeRef}
        src={embedSrc}
        title="Background Music"
        allow="autoplay; encrypted-media; picture-in-picture"
        allowFullScreen={false}
        onLoad={() => {
          if (isPlaying) {
            sendYouTubeCommand(iframeRef.current, 'unMute');
            sendYouTubeCommand(iframeRef.current, 'playVideo');
          } else {
            sendYouTubeCommand(iframeRef.current, 'mute');
            sendYouTubeCommand(iframeRef.current, 'pauseVideo');
          }
        }}
        className="w-full h-full border-0"
      />
    </div>
  );
}
