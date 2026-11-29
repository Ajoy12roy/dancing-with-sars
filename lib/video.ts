export const YOUTUBE_PRIVACY_HOST = 'https://www.youtube-nocookie.com';
export const YOUTUBE_IFRAME_API_URL = 'https://www.youtube.com/iframe_api';

export const PLAY_VISIBILITY_THRESHOLD = 0.5;
export const PAUSE_VISIBILITY_THRESHOLD = 0.25;

export interface YouTubeEmbedOptions {
  autoplay?: boolean;
  mute?: boolean;
}

export interface YouTubePlayerVars {
  controls: 0;
  disablekb: 1;
  rel: 0;
  modestbranding: 1;
  playsinline: 1;
  cc_load_policy: 1;
  enablejsapi: 1;
  fs: 0;
}

export interface ScrollPlaybackState {
  isPlaying: boolean;
  pausedByScroll: boolean;
  userPaused: boolean;
}

export function assertValidYouTubeId(id: string): string {
  if (!/^[A-Za-z0-9_-]{11}$/.test(id)) {
    throw new Error(`Invalid YouTube video ID: ${id}`);
  }
  return id;
}

export function buildYouTubeEmbedUrl(id: string, options?: YouTubeEmbedOptions): string {
  assertValidYouTubeId(id);
  const autoplay = options?.autoplay === false ? 0 : 1;
  const muteParam = options?.mute ? '&mute=1' : '';
  return `${YOUTUBE_PRIVACY_HOST}/embed/${id}?autoplay=${autoplay}${muteParam}&rel=0&modestbranding=1&playsinline=1&cc_load_policy=1`;
}

export function buildYouTubePlayerVars(id: string): YouTubePlayerVars {
  assertValidYouTubeId(id);
  return {
    controls: 0,
    disablekb: 1,
    rel: 0,
    modestbranding: 1,
    playsinline: 1,
    cc_load_policy: 1,
    enablejsapi: 1,
    fs: 0,
  };
}

/**
 * Formats seconds into mm:ss (e.g., 0:00, 1:05, 12:34).
 * Clamps negative, NaN, or non-finite values to 0:00.
 */
export function formatVideoTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '0:00';
  }
  const total = Math.floor(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Clamps a seek target time into [0, duration].
 */
export function clampSeekTime(time: number, duration: number): number {
  if (!Number.isFinite(duration) || duration <= 0) return 0;
  if (!Number.isFinite(time) || time < 0) return 0;
  return Math.min(duration, time);
}

/**
 * Computes a seek timestamp in [0, duration] from a normalized [0, 1] pointer ratio.
 */
export function computeSeekFromRatio(ratio: number, duration: number): number {
  if (!Number.isFinite(ratio)) return 0;
  const clampedRatio = Math.max(0, Math.min(1, ratio));
  return clampSeekTime(clampedRatio * duration, duration);
}

/**
 * Pure keyboard step helper for the seek slider (Arrow keys, Home, End).
 * Returns null for unhandled keys.
 */
export function computeKeyboardSeek(
  key: string,
  currentTime: number,
  duration: number,
  stepSeconds = 5
): number | null {
  if (!Number.isFinite(duration) || duration <= 0) return null;
  switch (key) {
    case 'ArrowRight':
    case 'ArrowUp':
      return clampSeekTime(currentTime + stepSeconds, duration);
    case 'ArrowLeft':
    case 'ArrowDown':
      return clampSeekTime(currentTime - stepSeconds, duration);
    case 'Home':
      return 0;
    case 'End':
      return duration;
    default:
      return null;
  }
}

/**
 * Pure visibility threshold state transition for scroll-driven play/pause.
 */
export function decideScrollPlaybackAction(
  ratio: number,
  state: ScrollPlaybackState,
  canAutoplay: boolean
): { action: 'play_muted' | 'pause_scroll' | 'none'; nextState: ScrollPlaybackState } {
  if (ratio < PAUSE_VISIBILITY_THRESHOLD) {
    if (state.isPlaying) {
      return {
        action: 'pause_scroll',
        nextState: {
          isPlaying: false,
          pausedByScroll: true,
          userPaused: state.userPaused,
        },
      };
    }
    return { action: 'none', nextState: state };
  }

  if (ratio >= PLAY_VISIBILITY_THRESHOLD && canAutoplay) {
    if (!state.isPlaying && !state.userPaused) {
      return {
        action: 'play_muted',
        nextState: {
          isPlaying: true,
          pausedByScroll: false,
          userPaused: false,
        },
      };
    }
  }

  return { action: 'none', nextState: state };
}

/**
 * Pure handler for YouTube IFrame API onStateChange events.
 */
export function handlePlayerStateChange(
  ytState: number,
  currentRatio: number,
  state: ScrollPlaybackState
): ScrollPlaybackState {
  if (ytState === 1) {
    return {
      isPlaying: true,
      pausedByScroll: false,
      userPaused: false,
    };
  }

  if (ytState === 2) {
    if (currentRatio >= PAUSE_VISIBILITY_THRESHOLD) {
      return {
        isPlaying: false,
        pausedByScroll: false,
        userPaused: true,
      };
    }
    return {
      isPlaying: false,
      pausedByScroll: true,
      userPaused: state.userPaused,
    };
  }

  if (ytState === 0) {
    return {
      isPlaying: false,
      pausedByScroll: false,
      userPaused: false,
    };
  }

  return state;
}
