/**
 * useAudio — Real ElevenLabs pre-generated audio playback
 *
 * - play(src)      : stops current audio, plays new src (skips if muted)
 * - stop()         : stops any current audio
 * - muted          : boolean reactive state
 * - toggleMute()   : pauses current audio (mute) OR resumes it (unmute)
 *
 * All audio files live in public/audio/ and are pre-generated,
 * so no API calls happen at runtime — module works offline.
 */

import { useCallback, useRef, useState } from 'react';

export function useAudio() {
  const audioRef  = useRef(null);   // current HTMLAudioElement
  const mutedRef  = useRef(false);  // sync ref so play() always sees current value
  const [muted, setMuted] = useState(false);

  /** Play a pre-generated audio file by its /audio/xxx.mp3 path */
  const play = useCallback((src) => {
    if (!src) return Promise.resolve();

    // Always stop whatever is currently playing
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }

    // If muted, don't start new audio
    if (mutedRef.current) return Promise.resolve();

    return new Promise((resolve) => {
      const audio = new Audio(src);
      audioRef.current = audio;

      const cleanup = () => {
        if (audioRef.current === audio) audioRef.current = null;
        resolve();
      };

      audio.onended = cleanup;
      audio.onerror = cleanup;
      audio.play().catch(cleanup);
    });
  }, []); // stable — reads mutedRef, not muted state

  /** Stop current audio immediately */
  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.src = '';
      audioRef.current = null;
    }
  }, []);

  /**
   * Toggle mute:
   *   muting   → pause current audio (keeps position in audioRef)
   *   unmuting → resume current audio from paused position
   */
  const toggleMute = useCallback(() => {
    const newMuted = !mutedRef.current;
    mutedRef.current = newMuted;
    setMuted(newMuted);

    if (audioRef.current) {
      if (newMuted) {
        audioRef.current.pause();
      } else {
        audioRef.current.play().catch(() => {});
      }
    }
  }, []);

  return { play, stop, muted, toggleMute };
}
