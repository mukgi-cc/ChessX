// Every sound in the game, made with Web Audio (no sound files).
// When to play them is decided in hooks/useClockSounds.js.
//
// Browsers only allow sound after the player has tapped or clicked, so the
// audio is started on the first tap (unlockSoundOnTap). A sound asked for
// before that is dropped, never saved up to play late.

const MUTED_KEY = 'chessx-muted';

// Each sound is one or more notes: at = start and length = duration in
// seconds, pitch in Hz, volume 0 to 1.
const SOUNDS = {
  turn: [
    { at: 0, length: 0.1, pitch: 660, volume: 0.25 },
    { at: 0.11, length: 0.14, pitch: 990, volume: 0.25 },
  ],
  minute: [{ at: 0, length: 0.2, pitch: 440, volume: 0.2 }],
  halfMinute: [
    { at: 0, length: 0.15, pitch: 440, volume: 0.2 },
    { at: 0.22, length: 0.15, pitch: 440, volume: 0.2 },
  ],
  tick: [{ at: 0, length: 0.1, pitch: 880, volume: 0.25 }],
  lastTick: [{ at: 0, length: 0.1, pitch: 1480, volume: 0.35, shape: 'triangle' }],
};

let audio = null;
let master = null; // everything goes through here, so mute is instant

// Start (or wake up) the audio. Must be called from a tap, click or key press.
async function unlock() {
  if (muted) return;
  try {
    if (!audio) {
      // iPhone: mix with the player's own music and respect the silent switch.
      if (navigator.audioSession) navigator.audioSession.type = 'ambient';
      audio = new AudioContext();
      master = audio.createGain();
      master.connect(audio.destination);
    }
    // Phones pause the audio when you switch apps, so this can happen again later.
    if (audio.state !== 'running') await audio.resume();
  } catch {
    // No sound on this device: the game works without it.
  }
}

export function unlockSoundOnTap() {
  for (const event of ['pointerup', 'touchend', 'click', 'keydown']) {
    window.addEventListener(event, unlock, { capture: true, passive: true });
  }
}

export function playSound(name) {
  if (muted || audio?.state !== 'running') return;
  for (const { at, length, pitch, volume, shape = 'sine' } of SOUNDS[name]) {
    const start = audio.currentTime + at;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = shape;
    osc.frequency.value = pitch;
    // Quick fade in and out, so the note doesn't click.
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(volume, start + 0.01);
    gain.gain.setValueAtTime(volume, start + length - 0.03);
    gain.gain.linearRampToValueAtTime(0, start + length);
    osc.connect(gain).connect(master);
    osc.start(start);
    osc.stop(start + length);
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
  if (master) master.gain.value = next ? 0 : 1;
  listeners.forEach((fn) => fn());
  // A beep to show that sound is back.
  if (!next) unlock().then(() => playSound('tick'));
}
