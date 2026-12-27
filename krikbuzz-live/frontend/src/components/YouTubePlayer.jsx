import { useCallback, useEffect, useRef, useState } from 'react';
import { Play, Pause, Maximize, Minimize, Maximize2, AlertCircle, X, Clock } from 'lucide-react';

export default function YouTubePlayer({
  videoId,
  title,
  duration,
  mp4Url,
  isPlaying = false,
  onPlay,
  onNext,
  onExpand,
  popupOnPlay = false,
  showControls = true,
  className = '',
}) {
  const [embedError, setEmbedError] = useState(false);
  const [thumbLevel, setThumbLevel] = useState(0); // 0: maxresdefault (16:9), 1: mqdefault (16:9), 2: stadium.jpg
  const [localPopupOpen, setLocalPopupOpen] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [fallbackFullscreen, setFallbackFullscreen] = useState(false);

  const wrapperRef = useRef(null);
  const iframeRef = useRef(null);
  const videoRef = useRef(null);

  useEffect(() => {
    setEmbedError(false);
    setThumbLevel(0);
    setIsPaused(false);
  }, [videoId, mp4Url]);

  useEffect(() => {
    const onFullscreenChange = () => {
      const active = Boolean(
        document.fullscreenElement || document.webkitFullscreenElement
      );
      setIsFullscreen(active);
      if (!active) setFallbackFullscreen(false);
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('webkitfullscreenchange', onFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', onFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', onFullscreenChange);
    };
  }, []);

  useEffect(() => {
    if (!localPopupOpen && !fallbackFullscreen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') {
        setLocalPopupOpen(false);
        setFallbackFullscreen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [localPopupOpen, fallbackFullscreen]);

  // Keep Play/Pause button synced with YouTube IFrame API playerState
  useEffect(() => {
    const handleMessage = (event) => {
      if (!event.origin.includes('youtube.com')) return;
      try {
        const data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data;
        if (data?.event === 'onStateChange' && typeof data.info === 'number') {
          if (data.info === 1) setIsPaused(false);
          if (data.info === 2 || data.info === 0) setIsPaused(true);
        } else if (
          data?.event === 'infoDelivery' &&
          data?.info &&
          typeof data.info.playerState === 'number'
        ) {
          if (data.info.playerState === 1) setIsPaused(false);
          if (data.info.playerState === 2 || data.info.playerState === 0) setIsPaused(true);
        }
      } catch {
        // Ignore non-JSON postMessage events
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  const sendYouTubeCommand = useCallback((func, args = []) => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    win.postMessage(JSON.stringify({ event: 'command', func, args }), '*');
  }, []);

  const handleTogglePlayPause = () => {
    if (mp4Url && videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
        setIsPaused(false);
      } else {
        videoRef.current.pause();
        setIsPaused(true);
      }
      return;
    }

    if (isPaused) {
      sendYouTubeCommand('playVideo');
      setIsPaused(false);
    } else {
      sendYouTubeCommand('pauseVideo');
      setIsPaused(true);
    }
  };

  const handleToggleFullscreen = async () => {
    // Exit fallback fullscreen if active
    if (fallbackFullscreen) {
      setFallbackFullscreen(false);
      setIsFullscreen(false);
      return;
    }

    const el = wrapperRef.current;
    if (!el) return;

    try {
      if (document.fullscreenElement || document.webkitFullscreenElement) {
        if (document.exitFullscreen) {
          await document.exitFullscreen();
        } else if (document.webkitExitFullscreen) {
          document.webkitExitFullscreen();
        }
        return;
      }

      if (el.requestFullscreen) {
        await el.requestFullscreen();
        return;
      }
      if (el.webkitRequestFullscreen) {
        el.webkitRequestFullscreen();
        return;
      }
    } catch {
      // Fall through to iPhone Safari CSS fullscreen fallback
    }

    // iPhone Safari / restricted WebView fallback
    setFallbackFullscreen(true);
    setIsFullscreen(true);
  };

  const handleIframeLoad = () => {
    const subscribe = () => {
      const win = iframeRef.current?.contentWindow;
      if (!win) return;
      win.postMessage(JSON.stringify({ event: 'listening', id: videoId }), '*');
      win.postMessage(
        JSON.stringify({ event: 'command', func: 'addEventListener', args: ['onStateChange'] }),
        '*'
      );
    };
    subscribe();
    setTimeout(subscribe, 350);
  };

  const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173';
  const embedSrc = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&playsinline=1&modestbranding=1&enablejsapi=1&origin=${encodeURIComponent(origin)}`;

  const thumbSrc =
    thumbLevel === 0
      ? `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`
      : thumbLevel === 1
        ? `https://i.ytimg.com/vi/${videoId}/mqdefault.jpg`
        : '/images/stadium.jpg';

  const handleTriggerPlay = () => {
    if (popupOnPlay) {
      setLocalPopupOpen(true);
    } else {
      onPlay?.();
    }
  };

  const renderEmbedPlayer = () => (
    <div className="w-full min-w-0 overflow-hidden rounded-2xl bg-[#030926]">
      <div
        ref={wrapperRef}
        className={`player-wrapper shrink-0 rounded-t-2xl ${fallbackFullscreen ? 'player-wrapper-fallback-fs' : ''}`}
      >
        {mp4Url ? (
          <video
            ref={videoRef}
            src={mp4Url}
            title={title}
            autoPlay
            controls
            playsInline
            onPlay={() => setIsPaused(false)}
            onPause={() => setIsPaused(true)}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
            className="object-contain"
          />
        ) : (
          <iframe
            ref={iframeRef}
            key={videoId}
            src={embedSrc}
            title={title}
            width="100%"
            height="100%"
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }}
            onLoad={handleIframeLoad}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            playsInline
            referrerPolicy="strict-origin-when-cross-origin"
            onError={() => setEmbedError(true)}
          />
        )}

        {fallbackFullscreen && (
          <button
            type="button"
            onClick={() => {
              setFallbackFullscreen(false);
              setIsFullscreen(false);
            }}
            aria-label="Exit fullscreen"
            className="absolute right-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-full border border-[#2452C7] bg-[#030926]/90 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-md"
          >
            <Minimize className="h-3.5 w-3.5 text-[#60A5FA]" />
            Exit Fullscreen
          </button>
        )}
      </div>

      {showControls && (
        <div className="flex items-center justify-between gap-2 border-t border-[#2452C7] bg-[#081748] px-3 py-2">
          <button
            type="button"
            onClick={handleTogglePlayPause}
            aria-label={isPaused ? 'Play video' : 'Pause video'}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#60A5FA] px-3.5 py-1.5 text-xs font-black text-[#030926] transition hover:brightness-105"
          >
            {isPaused ? <Play className="h-3.5 w-3.5 fill-current" /> : <Pause className="h-3.5 w-3.5 fill-current" />}
            {isPaused ? 'Play' : 'Pause'}
          </button>

          <div className="flex items-center gap-2">
            {onExpand && (
              <button
                type="button"
                onClick={onExpand}
                aria-label="Open in-app popup player"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#2452C7] bg-[#030926] px-3 py-1.5 text-xs font-bold text-white transition hover:border-[#60A5FA] hover:text-[#60A5FA]"
              >
                <Maximize2 className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Popup</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleToggleFullscreen}
              aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#2452C7] bg-[#030926] px-3 py-1.5 text-xs font-bold text-white transition hover:border-[#60A5FA] hover:text-[#60A5FA]"
            >
              {isFullscreen ? <Minimize className="h-3.5 w-3.5" /> : <Maximize className="h-3.5 w-3.5" />}
              <span>{isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );

  if (embedError && isPlaying) {
    return (
      <div
        className={`player-wrapper flex flex-col items-center justify-center rounded-2xl border border-[#2452C7] p-4 text-center ${className}`}
      >
        <AlertCircle className="h-8 w-8 text-[#60A5FA]" strokeWidth={2} />
        <p className="mt-2 font-display text-sm font-bold text-white">
          This video cannot be embedded
        </p>
        {onNext && (
          <button
            type="button"
            onClick={() => {
              setEmbedError(false);
              onNext();
            }}
            className="mt-3 rounded-full bg-[#60A5FA] px-4 py-1.5 text-xs font-black text-[#030926] transition hover:brightness-105"
          >
            Play Next Video
          </button>
        )}
      </div>
    );
  }

  if (isPlaying && !popupOnPlay) {
    return <div className={`w-full ${className}`}>{renderEmbedPlayer()}</div>;
  }

  return (
    <>
      <button
        type="button"
        onClick={handleTriggerPlay}
        aria-label={`Play ${title}`}
        className={`player-wrapper group block rounded-2xl text-left ${className}`}
      >
        <img
          src={thumbSrc}
          alt={title}
          onError={() => setThumbLevel((prev) => Math.min(2, prev + 1))}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#030926]/85 via-[#030926]/25 to-transparent" />

        {duration && (
          <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-lg bg-[#030926]/90 px-2.5 py-1 text-[11px] font-bold text-white ring-1 ring-[#60A5FA]/40 backdrop-blur-sm">
            <Clock className="h-3 w-3 text-[#60A5FA]" />
            {duration}
          </span>
        )}

        <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#60A5FA] text-[#030926] shadow-[0_0_28px_rgba(198,244,50,0.75)] ring-2 ring-[#60A5FA] transition duration-300 group-hover:bg-[#60A5FA] group-hover:text-white group-hover:shadow-[0_0_32px_rgba(255,46,147,0.85)] group-hover:ring-[#60A5FA]">
          <Play className="ml-0.5 h-7 w-7 fill-current" strokeWidth={2} />
        </span>
      </button>

      {localPopupOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onClick={() => setLocalPopupOpen(false)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0B0414]/95 p-2 backdrop-blur-xl sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="flex w-full max-w-[min(96vw,calc((100vh-8rem)*16/9))] flex-col overflow-hidden rounded-3xl border border-[#2452C7] bg-[#030926] shadow-2xl"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#2452C7] px-4 py-3">
              <h4 className="truncate font-display text-sm font-bold text-white sm:text-base">
                {title}
              </h4>
              <button
                type="button"
                onClick={() => setLocalPopupOpen(false)}
                aria-label="Close video player"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#2452C7] bg-[#081748] text-white transition hover:border-[#60A5FA] hover:bg-[#60A5FA]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderEmbedPlayer()}
          </div>
        </div>
      )}
    </>
  );
}
