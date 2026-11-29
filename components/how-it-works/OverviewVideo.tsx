'use client';

import {
  useState,
  useEffect,
  useRef,
  useId,
  useCallback,
  useSyncExternalStore,
} from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize,
  ExternalLink,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useNetworkMode } from '@/context';
import {
  YOUTUBE_PRIVACY_HOST,
  YOUTUBE_IFRAME_API_URL,
  PLAY_VISIBILITY_THRESHOLD,
  PAUSE_VISIBILITY_THRESHOLD,
  buildYouTubeEmbedUrl,
  buildYouTubePlayerVars,
  decideScrollPlaybackAction,
  handlePlayerStateChange,
  formatVideoTime,
  computeSeekFromRatio,
  computeKeyboardSeek,
  type YouTubePlayerVars,
  type ScrollPlaybackState,
} from '@/lib/video';
import { VideoStage } from '@/components/how-it-works/VideoStage';

export const AUTOPLAY_MUTED_NOTICE =
  'Sound is off. Use the speaker icon in the player to turn it on.';

export const VIDEO_CREDIT_LINE =
  'Contains modified Copernicus Sentinel data (ESA). NASA-ISRO NISAR data via ASF DAAC. River erosion estimate: UNDP Bangladesh. Some background footage is an AI-generated illustration.';

export const VIDEO_TRANSCRIPT =
  'Optical satellites see only clouds in monsoon. Radar sees through them. River erosion takes an estimated 8,700 hectares a year in Bangladesh. Using Sentinel-1 and NASA-ISRO NISAR radar, TerraPulse shows what changed between two dates, like floodwater across Sylhet, with sensitivity ranges. Observations, not forecasts. Open source, for researchers, planners and communities. TerraPulse: Earth insights, a safer tomorrow.';

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  mute: () => void;
  unMute: () => void;
  isMuted: () => boolean;
  setVolume: (volume: number) => void;
  getVolume: () => number;
  getCurrentTime: () => number;
  getDuration: () => number;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  destroy: () => void;
}

interface YTStateChangeEvent {
  data: number;
}

interface YTPlayerOptions {
  host?: string;
  videoId: string;
  playerVars?: YouTubePlayerVars;
  events?: {
    onReady?: () => void;
    onStateChange?: (event: YTStateChangeEvent) => void;
    onError?: () => void;
  };
}

interface YTNamespace {
  Player: new (element: HTMLElement, options: YTPlayerOptions) => YTPlayerInstance;
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

let ytApiPromise: Promise<void> | null = null;

function loadYouTubeIframeApi(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('No window'));
  }
  if (window.YT?.Player) {
    return Promise.resolve();
  }
  if (ytApiPromise) {
    return ytApiPromise;
  }

  ytApiPromise = new Promise<void>((resolve, reject) => {
    let settled = false;
    const timeoutId = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        ytApiPromise = null;
        reject(new Error('YouTube IFrame API load timeout'));
      }
    }, 6000);

    const prevCallback = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prevCallback?.();
      if (!settled) {
        settled = true;
        window.clearTimeout(timeoutId);
        resolve();
      }
    };

    const existingScript = document.querySelector<HTMLScriptElement>(
      `script[src="${YOUTUBE_IFRAME_API_URL}"]`
    );
    if (!existingScript) {
      const script = document.createElement('script');
      script.src = YOUTUBE_IFRAME_API_URL;
      script.async = true;
      script.onerror = () => {
        if (!settled) {
          settled = true;
          window.clearTimeout(timeoutId);
          ytApiPromise = null;
          reject(new Error('Failed to load YouTube IFrame API'));
        }
      };
      document.head.appendChild(script);
    }
  });

  return ytApiPromise;
}

function subscribeOnline(callback: () => void) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('online', callback);
  window.addEventListener('offline', callback);
  return () => {
    window.removeEventListener('online', callback);
    window.removeEventListener('offline', callback);
  };
}

function getOnlineSnapshot() {
  return typeof navigator !== 'undefined' ? navigator.onLine : true;
}

function getOnlineServerSnapshot() {
  return true;
}

interface OverviewVideoProps {
  videoId: string;
  title: string;
  aspectRatio?: string;
}

export function OverviewVideo({ videoId, title, aspectRatio = '16 / 9' }: OverviewVideoProps) {
  const shouldReduceMotion = useReducedMotion();
  const { effectiveOffline } = useNetworkMode();
  const isBrowserOnline = useSyncExternalStore(
    subscribeOnline,
    getOnlineSnapshot,
    getOnlineServerSnapshot
  );

  const isOffline = effectiveOffline || !isBrowserOnline;
  const canUseScrollApi = !isOffline && !shouldReduceMotion;

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [volume, setVolume] = useState(100);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(false);

  const [posterError, setPosterError] = useState(false);
  const [nearViewport, setNearViewport] = useState(false);
  const [apiReady, setApiReady] = useState(false);
  const [apiFailed, setApiFailed] = useState(false);
  const [fallbackPlaying, setFallbackPlaying] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);

  const transcriptBtnId = useId();
  const transcriptPanelId = useId();

  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageContainerRef = useRef<HTMLDivElement | null>(null);
  const playerHostRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const playerReadyRef = useRef(false);
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const seekBarRef = useRef<HTMLDivElement | null>(null);
  const isDraggingSeekRef = useRef(false);

  const currentRatioRef = useRef(0);
  const isPlayingRef = useRef(false);
  const isHoveredRef = useRef(false);
  const isFocusWithinRef = useRef(false);
  const hideTimerRef = useRef<number | null>(null);
  const playbackStateRef = useRef<ScrollPlaybackState>({
    isPlaying: false,
    pausedByScroll: false,
    userPaused: false,
  });

  useEffect(() => {
    isPlayingRef.current = isPlaying;
  }, [isPlaying]);

  const clearHideTimer = useCallback(() => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  }, []);

  const showControlsTemporarily = useCallback(() => {
    setControlsVisible(true);
    clearHideTimer();
    if (isPlayingRef.current) {
      hideTimerRef.current = window.setTimeout(() => {
        if (isPlayingRef.current && !isFocusWithinRef.current) {
          setControlsVisible(false);
        }
      }, 2500);
    }
  }, [clearHideTimer]);

  useEffect(() => {
    if (!isPlaying && (isHoveredRef.current || isFocusWithinRef.current)) {
      clearHideTimer();
    }
  }, [isPlaying, clearHideTimer]);

  useEffect(() => clearHideTimer, [clearHideTimer]);

  const useFallbackMode = !canUseScrollApi || apiFailed;
  const fallbackEmbedUrl = buildYouTubeEmbedUrl(videoId);

  // Listen for browser fullscreen changes (e.g., Esc key)
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  // 1. Observe near-viewport to lazily load YouTube IFrame API once
  useEffect(() => {
    if (!canUseScrollApi || apiFailed || nearViewport) return;
    if (typeof IntersectionObserver === 'undefined') return;
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [canUseScrollApi, apiFailed, nearViewport]);

  // 2. Load YouTube IFrame API when near viewport
  useEffect(() => {
    if (!nearViewport || !canUseScrollApi || apiFailed || apiReady) return;
    let cancelled = false;
    loadYouTubeIframeApi()
      .then(() => {
        if (!cancelled) setApiReady(true);
      })
      .catch(() => {
        if (!cancelled) setApiFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [nearViewport, canUseScrollApi, apiFailed, apiReady]);

  // 3. Instantiate YT.Player when API is ready
  useEffect(() => {
    if (!apiReady || useFallbackMode || !playerHostRef.current || !window.YT?.Player) {
      return;
    }

    let player: YTPlayerInstance | null = null;
    try {
      player = new window.YT.Player(playerHostRef.current, {
        host: YOUTUBE_PRIVACY_HOST,
        videoId,
        playerVars: buildYouTubePlayerVars(videoId),
        events: {
          onReady: () => {
            playerReadyRef.current = true;
            if (player) {
              try {
                setDuration(player.getDuration() || 0);
                setVolume(player.getVolume());
              } catch {
                // ignore
              }
            }
            const decision = decideScrollPlaybackAction(
              currentRatioRef.current,
              playbackStateRef.current,
              canUseScrollApi
            );
            playbackStateRef.current = decision.nextState;
            if (decision.action === 'play_muted' && player) {
              player.mute();
              player.playVideo();
              setIsPlaying(true);
              setIsMuted(true);
            }
          },
          onStateChange: (event: YTStateChangeEvent) => {
            const next = handlePlayerStateChange(
              event.data,
              currentRatioRef.current,
              playbackStateRef.current
            );
            playbackStateRef.current = next;
            setIsPlaying(next.isPlaying);
            if (player) {
              try {
                setIsMuted(player.isMuted());
                const dur = player.getDuration();
                if (dur > 0) setDuration(dur);
                setCurrentTime(player.getCurrentTime());
              } catch {
                // ignore if tearing down
              }
            }
          },
          onError: () => {
            setApiFailed(true);
          },
        },
      });
      playerRef.current = player;
    } catch {
      queueMicrotask(() => setApiFailed(true));
    }

    return () => {
      playerReadyRef.current = false;
      playerRef.current = null;
      if (player) {
        try {
          player.destroy();
        } catch {
          // ignore cleanup errors
        }
      }
    };
  }, [apiReady, useFallbackMode, videoId, canUseScrollApi]);

  // 4. Observe visibility (>= 0.5 play muted, < 0.25 pause)
  useEffect(() => {
    if (useFallbackMode || typeof IntersectionObserver === 'undefined') return;
    const el = containerRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const ratio = entry.intersectionRatio;
        currentRatioRef.current = ratio;

        if (!playerReadyRef.current || !playerRef.current) return;

        const decision = decideScrollPlaybackAction(
          ratio,
          playbackStateRef.current,
          canUseScrollApi
        );
        playbackStateRef.current = decision.nextState;

        if (decision.action === 'play_muted') {
          playerRef.current.mute();
          playerRef.current.playVideo();
          setIsPlaying(true);
          setIsMuted(true);
        } else if (decision.action === 'pause_scroll') {
          playerRef.current.pauseVideo();
          setIsPlaying(false);
        }
      },
      { threshold: [0, PAUSE_VISIBILITY_THRESHOLD, PLAY_VISIBILITY_THRESHOLD, 0.75, 1] }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [useFallbackMode, canUseScrollApi]);

  // 5. Poll time, duration, and muted state while playing
  useEffect(() => {
    if (!isPlaying || useFallbackMode) return;
    const intervalId = window.setInterval(() => {
      const p = playerRef.current;
      if (!p || !playerReadyRef.current) return;
      try {
        setIsMuted(p.isMuted());
        if (!isDraggingSeekRef.current) {
          setCurrentTime(p.getCurrentTime());
        }
        const dur = p.getDuration();
        if (dur > 0) setDuration(dur);
      } catch {
        // ignore
      }
    }, 250);
    return () => window.clearInterval(intervalId);
  }, [isPlaying, useFallbackMode]);

  const handleTogglePlay = useCallback(() => {
    const p = playerRef.current;
    if (!p || !playerReadyRef.current) return;
    if (isPlayingRef.current) {
      p.pauseVideo();
      playbackStateRef.current = {
        isPlaying: false,
        pausedByScroll: false,
        userPaused: true,
      };
      setIsPlaying(false);
      clearHideTimer();
      setControlsVisible(true);
    } else {
      p.playVideo();
      playbackStateRef.current = {
        isPlaying: true,
        pausedByScroll: false,
        userPaused: false,
      };
      setIsPlaying(true);
      showControlsTemporarily();
    }
  }, [clearHideTimer, showControlsTemporarily]);

  const handleToggleMute = useCallback(() => {
    const p = playerRef.current;
    if (!p || !playerReadyRef.current) return;
    if (p.isMuted()) {
      p.unMute();
      const currentVol = p.getVolume();
      if (currentVol === 0) {
        p.setVolume(80);
        setVolume(80);
      } else {
        setVolume(currentVol);
      }
      setIsMuted(false);
    } else {
      p.mute();
      setIsMuted(true);
    }
    showControlsTemporarily();
  }, [showControlsTemporarily]);

  const handleVolumeChange = useCallback(
    (newVol: number) => {
      const p = playerRef.current;
      if (!p || !playerReadyRef.current) return;
      const clamped = Math.max(0, Math.min(100, newVol));
      p.setVolume(clamped);
      setVolume(clamped);
      if (clamped === 0) {
        p.mute();
        setIsMuted(true);
      } else if (p.isMuted()) {
        p.unMute();
        setIsMuted(false);
      }
      showControlsTemporarily();
    },
    [showControlsTemporarily]
  );

  const handleToggleFullscreen = useCallback(() => {
    const target = stageContainerRef.current;
    if (!target) return;
    if (document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    } else {
      target.requestFullscreen?.().catch(() => {});
    }
    showControlsTemporarily();
  }, [showControlsTemporarily]);

  const seekToSeconds = useCallback(
    (targetTime: number) => {
      const p = playerRef.current;
      if (!p || !playerReadyRef.current) return;
      p.seekTo(targetTime, true);
      setCurrentTime(targetTime);
      showControlsTemporarily();
    },
    [showControlsTemporarily]
  );

  const seekFromClientX = useCallback(
    (clientX: number) => {
      if (!seekBarRef.current || duration <= 0) return;
      const rect = seekBarRef.current.getBoundingClientRect();
      if (rect.width <= 0) return;
      const ratio = (clientX - rect.left) / rect.width;
      const target = computeSeekFromRatio(ratio, duration);
      seekToSeconds(target);
    },
    [duration, seekToSeconds]
  );

  const handleFallbackPlay = () => {
    if (isOffline) return;
    setFallbackPlaying(true);
  };

  useEffect(() => {
    if (fallbackPlaying && iframeRef.current) {
      iframeRef.current.focus();
    }
  }, [fallbackPlaying]);

  const effectivePlaying = useFallbackMode ? fallbackPlaying : isPlaying;
  const progressPct = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  return (
    <div className="w-full max-w-5xl space-y-4">
      {/* Video Stage */}
      <div
        ref={containerRef}
        onPointerEnter={() => {
          isHoveredRef.current = true;
          showControlsTemporarily();
        }}
        onPointerMove={() => {
          isHoveredRef.current = true;
          showControlsTemporarily();
        }}
        onPointerLeave={() => {
          isHoveredRef.current = false;
          clearHideTimer();
          const hasKeyboardFocus = Boolean(
            containerRef.current?.querySelector(':focus-visible')
          );
          if (!hasKeyboardFocus) {
            isFocusWithinRef.current = false;
            setControlsVisible(false);
          }
        }}
        onFocusCapture={() => {
          isFocusWithinRef.current = true;
          showControlsTemporarily();
        }}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
            isFocusWithinRef.current = false;
            if (!isHoveredRef.current) {
              clearHideTimer();
              setControlsVisible(false);
            }
          }
        }}
        onKeyDown={(e) => {
          if (useFallbackMode || !apiReady) return;
          if (e.target instanceof HTMLInputElement) return;
          if (e.key === 'm' || e.key === 'M') {
            e.preventDefault();
            handleToggleMute();
          }
        }}
      >
        <VideoStage
          aspectRatio={aspectRatio}
          isPlaying={effectivePlaying}
          stageContainerRef={stageContainerRef}
        >
          {!useFallbackMode && apiReady ? (
            <div className="relative w-full h-full">
              {/* YouTube IFrame API Host */}
              <div ref={playerHostRef} className="w-full h-full" title={title} />

              {/* Click/Tap Surface over video to toggle play/pause and reveal controls */}
              <div
                className="absolute inset-0 z-10 cursor-pointer"
                onClick={() => {
                  handleTogglePlay();
                }}
                onTouchStart={() => {
                  showControlsTemporarily();
                }}
                aria-hidden="true"
              />

              {/* Custom Hover-Only Control Bar */}
              <div
                data-testid="custom-video-controls"
                className={`absolute inset-x-0 bottom-0 z-20 px-3 sm:px-4 pt-6 pb-2.5 bg-gradient-to-t from-black/85 via-black/55 to-transparent text-white ${
                  shouldReduceMotion ? '' : 'transition-all duration-200'
                } ${
                  controlsVisible
                    ? 'opacity-100 translate-y-0 pointer-events-auto'
                    : 'opacity-0 translate-y-1 pointer-events-none'
                }`}
                onClick={(e) => e.stopPropagation()}
              >
                {/* Seek Bar */}
                <div
                  ref={seekBarRef}
                  role="slider"
                  tabIndex={0}
                  aria-label="Seek video"
                  aria-valuemin={0}
                  aria-valuemax={Math.round(duration)}
                  aria-valuenow={Math.round(currentTime)}
                  aria-valuetext={`${formatVideoTime(currentTime)} of ${formatVideoTime(duration)}`}
                  onPointerDown={(e) => {
                    isDraggingSeekRef.current = true;
                    seekFromClientX(e.clientX);
                    e.currentTarget.setPointerCapture(e.pointerId);
                  }}
                  onPointerMove={(e) => {
                    if (isDraggingSeekRef.current) {
                      seekFromClientX(e.clientX);
                    }
                  }}
                  onPointerUp={() => {
                    isDraggingSeekRef.current = false;
                  }}
                  onKeyDown={(e) => {
                    const nextTime = computeKeyboardSeek(e.key, currentTime, duration);
                    if (nextTime !== null) {
                      e.preventDefault();
                      seekToSeconds(nextTime);
                    }
                  }}
                  className="w-full h-4 flex items-center cursor-pointer group focus-visible:outline-2 focus-visible:outline-white rounded-[2px] mb-1.5"
                >
                  <div className="w-full h-1 bg-white/30 rounded-full relative overflow-visible">
                    <div
                      className="h-full bg-[#00F0FF] rounded-full"
                      style={{ width: `${progressPct}%` }}
                    />
                    <div
                      className="w-3 h-3 rounded-full bg-white absolute top-1/2 -translate-y-1/2 -translate-x-1/2 shadow"
                      style={{ left: `${progressPct}%` }}
                    />
                  </div>
                </div>

                {/* Controls Row */}
                <div className="flex items-center justify-between gap-2 text-xs font-data">
                  <div className="flex items-center gap-2 sm:gap-3">
                    {/* Play / Pause */}
                    <button
                      type="button"
                      onClick={handleTogglePlay}
                      aria-label={isPlaying ? 'Pause' : 'Play'}
                      className="w-8 h-8 flex items-center justify-center rounded-[2px] hover:bg-white/15 cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
                    >
                      {isPlaying ? (
                        <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
                      ) : (
                        <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                      )}
                    </button>

                    {/* Mute / Unmute + Desktop Volume Slider */}
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleToggleMute}
                        aria-label={isMuted ? 'Unmute' : 'Mute'}
                        className="w-8 h-8 flex items-center justify-center rounded-[2px] hover:bg-white/15 cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
                      >
                        {isMuted ? (
                          <VolumeX className="w-4 h-4" aria-hidden="true" />
                        ) : (
                          <Volume2 className="w-4 h-4" aria-hidden="true" />
                        )}
                      </button>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={isMuted ? 0 : volume}
                        onChange={(e) => handleVolumeChange(Number(e.target.value))}
                        aria-label="Volume"
                        className="hidden sm:block w-16 accent-white cursor-pointer h-1"
                      />
                    </div>

                    {/* Time Display */}
                    <span className="text-[11px] tabular-nums text-white/90 select-none">
                      {formatVideoTime(currentTime)} / {formatVideoTime(duration)}
                    </span>
                  </div>

                  {/* Fullscreen Toggle */}
                  <button
                    type="button"
                    onClick={handleToggleFullscreen}
                    aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
                    className="w-8 h-8 flex items-center justify-center rounded-[2px] hover:bg-white/15 cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
                  >
                    {isFullscreen ? (
                      <Minimize className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Maximize className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          ) : fallbackPlaying ? (
            <iframe
              ref={iframeRef}
              src={fallbackEmbedUrl}
              title={title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
              className="w-full h-full border-0"
              tabIndex={0}
            />
          ) : (
            <div className="absolute inset-0 w-full h-full flex items-center justify-center">
              {/* Poster or Fallback Brand Mark */}
              {!posterError ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src="/video/how-it-works-poster.jpg"
                  alt=""
                  aria-hidden="true"
                  onError={() => setPosterError(true)}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 w-full h-full bg-surface-2 flex flex-col items-center justify-center p-6 text-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/brand/terrapulse-globe.png"
                    alt="TerraPulse brand mark"
                    className="w-24 h-24 md:w-32 md:h-32 object-contain opacity-80 mb-2 pointer-events-none"
                  />
                </div>
              )}

              {/* Overlay Action */}
              <div className="relative z-10 flex flex-col items-center justify-center p-4">
                {isOffline ? (
                  <div className="bg-surface/95 border border-hairline px-4 py-2.5 rounded-[2px] text-xs font-sans text-text-secondary text-center shadow-none">
                    The video needs an internet connection.
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleFallbackPlay}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleFallbackPlay();
                      }
                    }}
                    aria-label="Play the project video"
                    className="min-h-[44px] min-w-[44px] px-5 py-2.5 bg-accent text-text-on-accent hover:bg-accent-hover font-medium text-sm rounded-[2px] transition-colors flex items-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <Play className="w-4 h-4 fill-current shrink-0" aria-hidden="true" />
                    <span>Play video</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </VideoStage>
      </div>

      {/* Video Details & Transcript below player */}
      <div className="space-y-3">
        {!useFallbackMode && isPlaying && isMuted && (
          <p className="text-xs font-sans text-text-secondary">
            {AUTOPLAY_MUTED_NOTICE}
          </p>
        )}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <a
            href={`https://youtu.be/${videoId}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-data text-accent hover:underline inline-flex items-center gap-1 focus-visible:outline-2 focus-visible:outline-accent"
          >
            <span>Watch on YouTube</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </div>

        <p className="text-xs text-text-secondary leading-relaxed font-sans">
          {VIDEO_CREDIT_LINE}
        </p>

        <div>
          <button
            id={transcriptBtnId}
            type="button"
            aria-expanded={showTranscript}
            aria-controls={transcriptPanelId}
            onClick={() => setShowTranscript((v) => !v)}
            className="min-h-[44px] px-4 py-2 text-xs font-medium border border-hairline bg-surface hover:bg-surface-2 hover:border-accent text-text-primary rounded-[2px] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent inline-flex items-center"
          >
            {showTranscript ? 'Hide transcript' : 'Read transcript'}
          </button>

          <AnimatePresence initial={false}>
            {showTranscript && (
              <motion.div
                id={transcriptPanelId}
                role="region"
                aria-labelledby={transcriptBtnId}
                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                transition={
                  shouldReduceMotion ? { duration: 0 } : { duration: 0.22, ease: 'easeOut' }
                }
                className="overflow-hidden"
              >
                <div className="mt-2 border border-hairline rounded-[2px] bg-surface p-3.5 text-xs text-text-secondary leading-relaxed font-sans">
                  {VIDEO_TRANSCRIPT}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
