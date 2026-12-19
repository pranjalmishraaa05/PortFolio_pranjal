import { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { sound } from './sound';
import { progress } from '../empire/progress';

export const emit = (name, detail) => window.dispatchEvent(new CustomEvent(name, { detail }));

const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];
const GRAVITY_TARGETS = '#skills span, #skills h3, #education h3, #education li, #experience h3, #projects h3, #about h3, #contact h2';

const startGravity = () => {
    const els = [...document.querySelectorAll(GRAVITY_TARGETS)].slice(0, 90);
    const anims = els.map((el) =>
        el.animate(
            [
                { transform: 'translate(0,0) rotate(0deg)' },
                { transform: `translate(${(Math.random() - 0.5) * 50}px, ${-20 - Math.random() * 50}px) rotate(${(Math.random() - 0.5) * 24}deg)` },
            ],
            { duration: 2400 + Math.random() * 2600, iterations: Infinity, direction: 'alternate', easing: 'ease-in-out', composite: 'add' }
        )
    );
    return () => anims.forEach((a) => a.cancel());
};

const crownBurst = () => {
    const opts = { particleCount: 90, spread: 100, startVelocity: 45, colors: ['#ffd54a', '#d8a94b', '#ffffff', '#9b6cff'], disableForReducedMotion: true };
    confetti({ ...opts, origin: { x: 0.2, y: 0.9 }, angle: 60 });
    confetti({ ...opts, origin: { x: 0.8, y: 0.9 }, angle: 120 });
};

/*
 * Secret interactions (ignored while typing or with modifier keys):
 *  E → Emperor Mode   G → gravity   type "surf" → board chase
 *  ↑↑↓↓←→←→BA → full-screen takeover   shake the mouse → dizzy Emperor
 */
export function useEasterEggs() {
    const [royal, setRoyal] = useState(false);

    useEffect(() => {
        let royalOn = false;
        let stopGravity = null;
        let keys = [];
        let typed = '';
        const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        console.log(
            '%c👑 Pranjal\'s Empire has secrets.%c Press E, press G, type "surf", or try a certain famous code.',
            'color:#ffd54a;font-weight:bold;font-size:14px',
            'color:#aaa'
        );

        const isTyping = (t) => t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
        const onKey = (e) => {
            if (isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
            const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
            keys = [...keys, k].slice(-KONAMI.length);
            if (keys.join() === KONAMI.join()) {
                keys = [];
                emit('emperor:takeover');
                progress.unlock('konami');
                return;
            }
            if (k.length === 1) typed = (typed + k).slice(-8);
            if (typed.endsWith('surf')) {
                typed = '';
                emit('emperor:chase');
                progress.unlock('chase');
                return;
            }
            if (k === 'e') {
                royalOn = !royalOn;
                setRoyal(royalOn);
                emit('emperor:royal', { on: royalOn });
                if (royalOn) {
                    progress.unlock('royal');
                    crownBurst();
                    sound.fanfare();
                }
                else sound.blip();
                emit('emperor:say', {
                    text: royalOn ? 'EMPEROR MODE: ACTIVATED. Bowing is optional. Mostly.' : 'Back to mortal mode. How quaint.',
                    gesture: royalOn ? 'flex' : 'bow',
                });
            }
            if (k === 'g' && !reduce) {
                if (stopGravity) {
                    stopGravity();
                    stopGravity = null;
                } else {
                    stopGravity = startGravity();
                    progress.unlock('gravity');
                }
                sound.whoosh();
                emit('emperor:say', {
                    text: stopGravity ? 'Gravity? Never heard of her.' : "Gravity restored. You're welcome.",
                    gesture: 'present',
                });
            }
        };

        // mouse shake → dizzy Emperor
        let lastX = 0;
        let lastDir = 0;
        let flips = [];
        const onMove = (e) => {
            if (e.pointerType !== 'mouse') return;
            const dx = e.clientX - lastX;
            lastX = e.clientX;
            if (Math.abs(dx) < 18) return;
            const dir = Math.sign(dx);
            if (dir !== lastDir) {
                lastDir = dir;
                const now = performance.now();
                flips = [...flips.filter((f) => now - f < 900), now];
                if (flips.length >= 7) {
                    flips = [];
                    emit('emperor:dizzy');
                }
            }
        };

        window.addEventListener('keydown', onKey);
        window.addEventListener('pointermove', onMove, { passive: true });
        return () => {
            window.removeEventListener('keydown', onKey);
            window.removeEventListener('pointermove', onMove);
            stopGravity?.();
        };
    }, []);

    return { royal };
}
