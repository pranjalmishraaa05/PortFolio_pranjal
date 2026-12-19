import { useSyncExternalStore } from 'react';
import { sound } from '../emperor/sound';

/* Local-only progress: badges, hidden crowns, counters. Nothing leaves the browser. */
const KEY = 'empire-progress';

export const BADGES = [
    { id: 'intro', name: 'Front Row Seat', desc: 'Watched the Emperor make his entrance.' },
    { id: 'poke', name: 'Royal Audience', desc: 'Poked the Emperor 5 times.' },
    { id: 'royal', name: 'Long Live the Emperor', desc: 'Activated Emperor Mode (press E).' },
    { id: 'gravity', name: 'Gravity Who?', desc: 'Switched off gravity (press G).' },
    { id: 'chase', name: 'Board Chase', desc: 'Raced the Emperor (type "surf").' },
    { id: 'konami', name: 'Old-School Gamer', desc: 'Triggered the takeover with a famous code.' },
    { id: 'command', name: 'Command Access', desc: 'Opened the Emperor Command Center.' },
    { id: 'portal', name: 'Portal Hopper', desc: 'Travelled through 3 portals.' },
    { id: 'explorer', name: 'Explorer', desc: 'Visited every section of the empire.' },
    { id: 'ask', name: 'Curious Mind', desc: 'Asked Pranjal a question.' },
    { id: 'roast', name: 'Thick Skin', desc: 'Switched on Roast Mode (press R).' },
    { id: 'runner', name: 'Emperor Run', desc: 'Collected 10 crowns in a single run.' },
    { id: 'crowns', name: 'Crown Collector', desc: 'Found all 5 hidden crowns.' },
    { id: 'vault', name: 'Vault Breaker', desc: 'Opened the Secret Vault.' },
];
export const CROWN_IDS = ['home', 'about', 'experience', 'projects', 'education'];

const blank = { badges: {}, crowns: [], pokes: 0, portals: 0, sections: [], best: 0, roast: false };
const load = () => {
    try {
        return { ...blank, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
    } catch {
        return { ...blank };
    }
};

let state = load();
const subs = new Set();
const commit = (next) => {
    state = next;
    localStorage.setItem(KEY, JSON.stringify(state));
    subs.forEach((fn) => fn());
};

export const toast = (detail) => window.dispatchEvent(new CustomEvent('empire:toast', { detail }));

export const progress = {
    get: () => state,
    subscribe(fn) {
        subs.add(fn);
        return () => subs.delete(fn);
    },
    unlock(id) {
        if (state.badges[id]) return;
        const badge = BADGES.find((b) => b.id === id);
        if (!badge) return;
        commit({ ...state, badges: { ...state.badges, [id]: Date.now() } });
        sound.fanfare();
        toast({ kind: 'badge', title: `Badge unlocked: ${badge.name}`, desc: badge.desc });
    },
    collectCrown(id) {
        if (state.crowns.includes(id)) return;
        const crowns = [...state.crowns, id];
        commit({ ...state, crowns });
        sound.clank();
        toast({ kind: 'crown', title: `Hidden crown ${crowns.length}/${CROWN_IDS.length}`, desc: crowns.length === CROWN_IDS.length ? 'The Secret Vault is now unlocked — open the Command Center (C).' : 'Keep exploring — more crowns are hidden in the empire.' });
        if (crowns.length === CROWN_IDS.length) progress.unlock('crowns');
    },
    bump(key, by = 1) {
        commit({ ...state, [key]: (state[key] || 0) + by });
        return state[key];
    },
    set(key, value) {
        commit({ ...state, [key]: value });
    },
    addSection(id) {
        if (state.sections.includes(id)) return state.sections.length;
        commit({ ...state, sections: [...state.sections, id] });
        return state.sections.length;
    },
};

export const useProgress = () => useSyncExternalStore(progress.subscribe, progress.get);
