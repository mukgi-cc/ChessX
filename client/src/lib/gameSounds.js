// The game's sounds: plays the files in assets/sfx/ and remembers mute.
// Which sound goes with which game event is in SOUND_FOR; when they play is
// in hooks/useGameSounds.js. The ticking under one minute is LOW_TIME, and
// when it runs is in hooks/useLowTimeSound.js.
//
// Browsers only allow sound after the player has tapped or clicked, so the
// audio is started on the first tap (unlockSoundOnTap). A sound asked for
// before that is dropped, never saved up to play late.

import { GAME_EVENTS } from '@shared';
import drawUrl from '../assets/sfx/Card Draw sfx.mp3';
import moveUrl from '../assets/sfx/move-self.mp3';
import captureUrl from '../assets/sfx/capture.mp3';
import castleUrl from '../assets/sfx/castle.mp3';
import lowTimeUrl from '../assets/sfx/Sub 1min.mp3';

// volume: 1 = as recorded.
const SOUND_FOR = {
  [GAME_EVENTS.DRAW]: { url: drawUrl, volume: 1 },
  [GAME_EVENTS.MOVE]: { url: moveUrl },
  [GAME_EVENTS.CAPTURE]: { url: captureUrl },
  [GAME_EVENTS.CASTLE]: { url: castleUrl },
};

// The ticking clock, repeated for as long as it's needed and kept quieter
// than the other sounds. The file is 9 s long; `loop` (seconds) is where a
// repeat falls exactly on the beat, so you can't hear where it starts again.
const LOW_TIME = { url: lowTimeUrl, volume: 0.6, loop: 8.136 };

const MUTED_KEY = 'chessx-muted';

let audio = null;
let output = null; // everything goes through here, so mute is instant
const clips = {}; // game event → sound, ready to play
let lowTimeClip = null;

// Load every file up front, so the short ones play without a delay.
// (An offline context can decode before the first tap.)
async function preload() {
  const decoder = new OfflineAudioContext(1, 1, 48_000);
  const load = async (url) => {
    const file = await fetch(url);
    return decoder.decodeAudioData(await file.arrayBuffer());
  };
  // allSettled: a sound that can't load just stays silent.
  await Promise.allSettled([
    ...Object.entries(SOUND_FOR).map(async ([event, { url }]) => {
      clips[event] = await load(url);
    }),
    load(LOW_TIME.url).then((clip) => {
      lowTimeClip = clip;
      syncTicking();
    }),
  ]);
}

// Start (or wake up) the audio. Must be called from a tap, click or key press.
async function unlock() {
  if (muted) return;
  try {
    if (!audio) {
      // iPhone: mix with the player's own music and respect the silent switch.
      if (navigator.audioSession) navigator.audioSession.type = 'ambient';
      audio = new AudioContext();
      output = audio.createGain();
      output.connect(audio.destination);
    }
    // Phones pause the audio when you switch apps, so this can happen again later.
    if (audio.state !== 'running') await audio.resume();
    syncTicking();
  } catch {
    // No sound on this device: the game works without it.
  }
}

export function unlockSoundOnTap() {
  preload().catch(() => {}); // no Web Audio: the game works without sound
  for (const event of ['pointerup', 'touchend', 'click', 'keydown']) {
    window.addEventListener(event, unlock, { capture: true, passive: true });
  }
}

// Play the sound for a game event, if it has one. Every call plays its own
// copy, so quick moves in a row are all heard.
export function playEvent(event) {
  if (muted || audio?.state !== 'running' || !clips[event]) return;
  const source = audio.createBufferSource();
  source.buffer = clips[event];
  const gain = audio.createGain();
  gain.gain.value = SOUND_FOR[event].volume ?? 1;
  source.connect(gain).connect(output);
  source.start();
}

// ---- ticking under one minute ---------------------------------------------

let tickingUntil = null; // when the clock being heard hits zero (Date.now() time), or null
let ticking = null; // the sound playing right now

// Tick until `until`, or stop at once with null. Calling it again while it
// ticks (the server sends the time after every move) doesn't restart it.
export function setTicking(until) {
  tickingUntil = until;
  syncTicking();
}

// Start or stop the ticking to match what's wanted. Also called when sound is
// unlocked or unmuted, so it picks up again in the middle of the minute.
function syncTicking() {
  const on = tickingUntil !== null && !muted && audio?.state === 'running' && lowTimeClip;
  if (on && !ticking) {
    ticking = audio.createBufferSource();
    ticking.buffer = lowTimeClip;
    ticking.loop = true;
    ticking.loopEnd = LOW_TIME.loop;
    const gain = audio.createGain();
    gain.gain.value = LOW_TIME.volume;
    ticking.connect(gain).connect(output);
    // Start at the point that matches the time left.
    const intoMinute = Math.max(0, 60 - (tickingUntil - Date.now()) / 1000);
    ticking.start(0, intoMinute % LOW_TIME.loop);
  } else if (!on && ticking) {
    ticking.stop();
    ticking = null;
  }
}

// ---- mute, remembered on this device --------------------------------------

function loadMuted() {
  try {
    return localStorage.getItem(MUTED_KEY) === '1';
  } catch {
    return false;
  }
}

let muted = loadMuted();
const listeners = new Set();

export const isMuted = () => muted;
export const subscribeMuted = (fn) => {
  listeners.add(fn);
  return () => listeners.delete(fn);
};

export function setMuted(next) {
  muted = next;
  try {
    localStorage.setItem(MUTED_KEY, next ? '1' : '0');
  } catch {
    // Storage is blocked: the choice lasts until the page is closed.
  }
  if (output) output.gain.value = next ? 0 : 1;
  listeners.forEach((fn) => fn());
  syncTicking();
  // The move sound, to show that sound is back.
  if (!next) unlock().then(() => playEvent(GAME_EVENTS.MOVE));
}
