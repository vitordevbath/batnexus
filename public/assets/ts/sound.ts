import { SOUND } from './animation.config.js';

/**
 * Optional UI sounds, synthesized with the Web Audio API (no binary
 * asset files to source, host, or keep in sync with the palette).
 * Off by default; persisted to localStorage once the user opts in via
 * the header toggle.
 */

export type ToneKind = 'click' | 'success' | 'error';

const STORAGE_KEY = 'bn-sound-enabled';

let audioContext: AudioContext | null = null;

export function isSoundEnabled(): boolean {
    return window.localStorage.getItem(STORAGE_KEY) === '1';
}

export function toggleSound(): boolean {
    const next = !isSoundEnabled();
    window.localStorage.setItem(STORAGE_KEY, next ? '1' : '0');
    return next;
}

function ensureAudioContext(): AudioContext | null {
    if (audioContext !== null) {
        return audioContext;
    }
    try {
        audioContext = new AudioContext();
        return audioContext;
    } catch {
        return null;
    }
}

export function playTone(kind: ToneKind): void {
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
