import { SOUND } from './animation.config.js';
const STORAGE_KEY = 'bn-sound-enabled';
let audioContext = null;
export function isSoundEnabled() {
    return window.localStorage.getItem(STORAGE_KEY) === '1';
}
export function toggleSound() {
    const next = !isSoundEnabled();
    window.localStorage.setItem(STORAGE_KEY, next ? '1' : '0');
    return next;
}
function ensureAudioContext() {
    if (audioContext !== null) {
        return audioContext;
    }
    try {
        audioContext = new AudioContext();
        return audioContext;
    }
    catch {
        return null;
    }
}
export function playTone(kind) {
    if (!isSoundEnabled()) {
        return;
    }
    const ctx = ensureAudioContext();
    if (ctx === null) {
        return;
    }
    const tone = SOUND[kind];
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    oscillator.type = tone.type;
    oscillator.frequency.value = tone.frequency;
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    const now = ctx.currentTime;
    const durationSeconds = tone.durationMs / 1000;
    gainNode.gain.setValueAtTime(SOUND.volume, now);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + durationSeconds);
    oscillator.start(now);
    oscillator.stop(now + durationSeconds);
}
