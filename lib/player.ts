"use client";

import { useSyncExternalStore } from "react";
import { partAt, type Track } from "./track";

/**
 * One audio element for the whole site, so a conversation keeps playing while
 * you move between pages. It is made the first time something is played.
 */
interface State {
  track: Track | null;
  playing: boolean;
  waiting: boolean;
  failed: boolean;
  time: number;
  duration: number;
  rate: number;
}

const EMPTY: State = { track: null, playing: false, waiting: false, failed: false, time: 0, duration: 0, rate: 1 };
const POSITIONS = "liu:positions";
const LAST = "liu:last";
let state = EMPTY;
let audio: HTMLAudioElement | null = null;
let pendingSeek: number | null = null;
let savedAt = 0;
const listeners = new Set<() => void>();

function set(patch: Partial<State>) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

function read<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? "") as T;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Private windows can refuse storage. Playing still works.
  }
}

function savePosition() {
  if (!state.track) return;
  const positions = read<Record<string, number>>(POSITIONS, {});
  const finished = state.duration > 0 && state.time > state.duration - 30;
  if (finished) delete positions[state.track.number];
  else positions[state.track.number] = Math.floor(state.time);
  write(POSITIONS, positions);
  write(LAST, finished ? null : state.track);
}

/** Tells the lock screen what is on. In a mix, that is whoever is talking. */
let announced = "";
function announce() {
  const { track, time } = state;
  if (!track || !("mediaSession" in navigator)) return;
  const part = track.parts?.[partAt(track, time)];
  const key = `${track.number} ${part?.at ?? ""}`;
  if (key === announced) return;
  announced = key;
  navigator.mediaSession.metadata = new MediaMetadata({
    title: part ? part.name : track.title,
    artist: part ? track.title : "Life in Uptime",
    album: "Life in Uptime",
    artwork: [{ src: "/cover-art.jpg", sizes: "600x600", type: "image/jpeg" }],
  });
  navigator.mediaSession.setActionHandler("nexttrack", track.parts ? () => step(1) : null);
  navigator.mediaSession.setActionHandler("previoustrack", track.parts ? () => step(-1) : null);
}

function element(): HTMLAudioElement {
  if (audio) return audio;
  audio = new Audio();
  audio.preload = "metadata";
  audio.addEventListener("loadedmetadata", () => {
    if (pendingSeek !== null && audio) audio.currentTime = pendingSeek;
    pendingSeek = null;
    if (audio && Number.isFinite(audio.duration)) set({ duration: audio.duration });
    if (audio) audio.playbackRate = state.rate;
  });
  audio.addEventListener("play", () => set({ playing: true, failed: false }));
  audio.addEventListener("pause", () => {
    set({ playing: false });
    savePosition();
  });
  audio.addEventListener("waiting", () => set({ waiting: true }));
  audio.addEventListener("playing", () => set({ waiting: false }));
  audio.addEventListener("error", () => set({ failed: true, playing: false, waiting: false }));
  audio.addEventListener("timeupdate", () => {
    if (!audio || pendingSeek !== null) return;
    set({ time: audio.currentTime });
    announce();
    if (Date.now() - savedAt > 5000) {
      savedAt = Date.now();
      savePosition();
    }
  });
  if ("mediaSession" in navigator) {
    navigator.mediaSession.setActionHandler("play", () => toggle());
    navigator.mediaSession.setActionHandler("pause", () => toggle());
    navigator.mediaSession.setActionHandler("seekbackward", () => skip(-15));
    navigator.mediaSession.setActionHandler("seekforward", () => skip(30));
  }
  return audio;
}

/** Plays an episode from `at`, or from where this listener left off. */
export function play(track: Track, at?: number) {
  const el = element();
  const fresh = state.track?.number !== track.number || !el.src;
  if (fresh) {
    if (state.track) savePosition();
    const start = at ?? read<Record<string, number>>(POSITIONS, {})[track.number] ?? 0;
    pendingSeek = start;
    set({ track, time: start, duration: track.seconds, failed: false, waiting: true });
    el.src = track.src;
    announce();
  } else if (at !== undefined) {
    seek(at);
  }
  el.play().catch((error: Error) => {
    if (error.name !== "AbortError") set({ failed: error.name !== "NotAllowedError", waiting: false, playing: false });
  });
}

export function toggle() {
  if (!state.track) return;
  if (state.playing) element().pause();
  else play(state.track);
}

export function seek(to: number) {
  const el = element();
  const time = Math.max(0, Math.min(to, state.duration || to));
  if (el.readyState >= 1) el.currentTime = time;
  else pendingSeek = time;
  set({ time });
}

export function skip(by: number) {
  seek(state.time + by);
}

/** Moves to the next voice in a mix, or back to the start of this one. */
export function step(by: 1 | -1) {
  const { track, time } = state;
  if (!track?.parts) return;
  const now = partAt(track, time);
  // Going back in the first few seconds means the person before, like any player.
  const to = by === 1 ? now + 1 : time - track.parts[now].at > 3 ? now : now - 1;
  if (to < track.parts.length) seek(track.parts[Math.max(0, to)].at);
}

export function setRate(rate: number) {
  set({ rate });
  if (audio) audio.playbackRate = rate;
}

export function close() {
  audio?.pause();
  if (audio) {
    audio.removeAttribute("src");
    audio.load();
  }
  write(LAST, null);
  set({ ...EMPTY, rate: state.rate });
}

/** Brings back the last unfinished episode, paused, when someone returns. */
export function restore() {
  if (state.track) return;
  const track = read<Track | null>(LAST, null);
  const time = track ? read<Record<string, number>>(POSITIONS, {})[track.number] ?? 0 : 0;
  if (track?.src && time > 30) set({ track, time, duration: track.seconds });
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function usePlayer<T>(select: (state: State) => T): T {
  return useSyncExternalStore(subscribe, () => select(state), () => select(EMPTY));
}
