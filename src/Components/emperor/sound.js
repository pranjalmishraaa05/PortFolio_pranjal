/*
 * Tiny synthesized sound kit (Web Audio, no files).
 * Muted by default; only the visitor's own click turns it on.
 */
const KEY = 'emperor-sound';
let ctx = null;
let master = null;
let noise = null;
let hum = null;
let enabled = typeof localStorage !== 'undefined' && localStorage.getItem(KEY) === '1';
const listeners = new Set();

const ensure = () => {
    if (ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
};

const ready = () => enabled && ctx && ctx.state === 'running';

const env = (gainNode, t, peak, attack, release) => {
    gainNode.gain.setValueAtTime(0.0001, t);
    gainNode.gain.exponentialRampToValueAtTime(peak, t + attack);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, t + attack + release);
};

const startHum = () => {
    if (hum || !ctx) return;
    const g = ctx.createGain();
    g.gain.value = 0;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 320;
    const oscs = [68, 68.7, 136].map((f) => {
        const o = ctx.createOscillator();
        o.type = f > 100 ? 'triangle' : 'sine';
        o.frequency.value = f;
        o.connect(lp);
        o.start();
        return o;
    });
    lp.connect(g).connect(master);
    hum = { g, oscs };
};

export const sound = {
    get enabled() {
        return enabled;
    },
    subscribe(fn) {
        listeners.add(fn);
        return () => listeners.delete(fn);
    },
    async setEnabled(v) {
        enabled = v;
        localStorage.setItem(KEY, v ? '1' : '0');
        if (v) {
            ensure();
            if (!ctx) return;
            await ctx.resume();
            startHum();
            master.gain.setTargetAtTime(0.55, ctx.currentTime, 0.1);
            sound.blip();
        } else if (ctx) {
            master.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
        }
        listeners.forEach((fn) => fn(v));
    },
    /* resume after a page reload once the visitor interacts (browsers require a gesture) */
    armResume() {
        if (!enabled) return;
        const go = () => {
            window.removeEventListener('pointerdown', go);
            window.removeEventListener('keydown', go);
            sound.setEnabled(true);
        };
        window.addEventListener('pointerdown', go, { once: true });
        window.addEventListener('keydown', go, { once: true });
    },
    /* board hover hum follows the mascot's speed (0..1) */
    hover(level) {
        if (!ready() || !hum) return;
        hum.g.gain.setTargetAtTime(0.025 + Math.min(1, level) * 0.06, ctx.currentTime, 0.15);
        hum.oscs[2].frequency.setTargetAtTime(136 + level * 60, ctx.currentTime, 0.2);
    },
    whoosh() {
        if (!ready()) return;
        const t = ctx.currentTime;
        const src = ctx.createBufferSource();
        src.buffer = noise;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.Q.value = 1.2;
        bp.frequency.setValueAtTime(300, t);
        bp.frequency.exponentialRampToValueAtTime(2200, t + 0.3);
        bp.frequency.exponentialRampToValueAtTime(400, t + 0.7);
        const g = ctx.createGain();
        env(g, t, 0.22, 0.25, 0.5);
        src.connect(bp).connect(g).connect(master);
        src.start(t);
        src.stop(t + 0.8);
    },
    /* metallic armour clank */
    clank() {
        if (!ready()) return;
        const t = ctx.currentTime;
        [523, 1387, 2213, 3120].forEach((f, i) => {
            const o = ctx.createOscillator();
            o.type = 'sine';
            o.frequency.value = f;
            const g = ctx.createGain();
            env(g, t, 0.12 / (i + 1), 0.004, 0.5 - i * 0.08);
            o.connect(g).connect(master);
            o.start(t);
            o.stop(t + 0.6);
        });
    },
    blip() {
        if (!ready()) return;
        const t = ctx.currentTime;
        const o = ctx.createOscillator();
        o.frequency.setValueAtTime(880, t);
        o.frequency.exponentialRampToValueAtTime(1320, t + 0.06);
        const g = ctx.createGain();
        env(g, t, 0.06, 0.005, 0.1);
        o.connect(g).connect(master);
        o.start(t);
        o.stop(t + 0.15);
    },
    /* royal entrance: low boom + brass-like swell */
    fanfare() {
        if (!ready()) return;
        const t = ctx.currentTime;
        const boom = ctx.createOscillator();
        boom.frequency.setValueAtTime(90, t);
        boom.frequency.exponentialRampToValueAtTime(38, t + 1.2);
        const bg = ctx.createGain();
        env(bg, t, 0.5, 0.01, 1.3);
        boom.connect(bg).connect(master);
        boom.start(t);
        boom.stop(t + 1.4);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(400, t);
        lp.frequency.exponentialRampToValueAtTime(2600, t + 1.2);
        lp.connect(master);
        [146.8, 220, 293.7, 370, 440].forEach((f, i) => {
            const o = ctx.createOscillator();
            o.type = 'sawtooth';
            o.frequency.value = f;
            const g = ctx.createGain();
            env(g, t + i * 0.08, 0.05, 0.5, 1.6);
            o.connect(g).connect(lp);
            o.start(t + i * 0.08);
            o.stop(t + 2.4);
        });
    },
};
