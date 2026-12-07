"use client";

const CHAT_SOUND_MUTE_KEY = "qn_chat_sound_muted";
const SOUND_FILE_URL = "/sounds/message-chime.wav";
const SOUND_COOLDOWN_MS = 1200;

let sharedAudioEl = null;
let sharedAudioCtx = null;
let lastPlayedAt = 0;

export function isChatSoundMuted() {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(CHAT_SOUND_MUTE_KEY) === "true";
  } catch {
    return false;
  }
}

export function setChatSoundMuted(muted) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CHAT_SOUND_MUTE_KEY, muted ? "true" : "false");
    window.dispatchEvent(new Event("qn:chat-sound-pref"));
  } catch {
    // Ignore storage errors
  }
}

function getAudioContext() {
  if (typeof window === "undefined") return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    try {
      sharedAudioCtx = new AudioCtx();
    } catch {
      return null;
    }
  }
  return sharedAudioCtx;
}

/**
 * Unlocks audio playback on first user interaction so browser autoplay policies
 * permit subsequent incoming message chimes cleanly.
 */
export function unlockChatAudio() {
  if (typeof window === "undefined") return;
  try {
    const ctx = getAudioContext();
    if (ctx && ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    if (!sharedAudioEl) {
      sharedAudioEl = new Audio(SOUND_FILE_URL);
      sharedAudioEl.preload = "auto";
      sharedAudioEl.volume = 0.55;
    }
  } catch {
    // Ignore unlock failures
  }
}

/**
 * Web Audio API synthesized soft two-tone bell chime fallback.
 */
function playWebAudioFallback() {
  try {
    const ctx = getAudioContext();
    if (!ctx) return false;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    if (ctx.state !== "running") return false;

    const now = ctx.currentTime;
    const playTone = (freq, startOffset, duration, peakGain) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.linearRampToValueAtTime(peakGain, now + startOffset + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    playTone(659.25, 0, 0.18, 0.14); // E5
    playTone(987.77, 0.095, 0.26, 0.16); // B5
    return true;
  } catch {
    return false;
  }
}

/**
 * Plays a subtle notification sound for a new incoming chat message.
 * Respects localStorage mute state, cooldown, and browser autoplay policies.
 */
export function playIncomingMessageSound({ force = false } = {}) {
  if (typeof window === "undefined") return;
  if (!force && isChatSoundMuted()) return;

  const now = Date.now();
  if (!force && now - lastPlayedAt < SOUND_COOLDOWN_MS) return;
  lastPlayedAt = now;

  try {
    if (!sharedAudioEl) {
      sharedAudioEl = new Audio(SOUND_FILE_URL);
      sharedAudioEl.preload = "auto";
    }
    sharedAudioEl.volume = 0.55;
    sharedAudioEl.currentTime = 0;

    const playPromise = sharedAudioEl.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        // Fallback to Web Audio API if file playback fails or is not ready
        playWebAudioFallback();
      });
    }
  } catch {
    playWebAudioFallback();
  }
}
