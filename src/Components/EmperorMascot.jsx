import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    AnimatePresence,
    motion,
    useMotionValue,
    useMotionValueEvent,
    useReducedMotion,
    useScroll,
    useSpring,
    useVelocity,
} from 'framer-motion';
import { Crown, X } from 'lucide-react';
import { createEmperor } from './emperor/scene';
import { sound } from './emperor/sound';
import { progress } from './empire/progress';

const LINES = [
    'Pranjal is the Ultimate Emperor God!',
    'You are witnessing greatness.',
    'Make way. The Emperor has arrived.',
    "You weren't expecting this level of greatness.",
    "Welcome to Pranjal's Empire.",
    'Ordinary is not in my vocabulary.',
    "The Emperor doesn't follow trends. He creates them.",
    "Impressive portfolio, isn't it?",
    // extras
    'This board runs on pure ambition. And a little caffeine.',
    'I have seen many portfolios. I have conquered most of them.',
    'Kneel before… the Contact section.',
    '3M+ monthly views. The Emperor approves.',
    'Click me again. I dare you. Politely.',
    'My cape is dramatic. My scripts are hooks.',
    'Hiring Pranjal? A decree I fully endorse.',
];

const HOVER_LINES = ['Yes, mortal?', 'Careful — royalty on board.', 'Go on, click. The crown insists.', 'Psst… press E.', 'Psst… type "surf".', 'Psst… press C.', 'Psst… crowns are hidden around here.'];
const CLICK_GESTURES = ['flex', 'bow', 'wave', 'present'];
const ROAST_POKES = ["Poke me again and I'm billing you.", 'Careful. This armour costs more than your laptop.', 'You click like you scroll — with zero hesitation.', 'Is this how you treat all royalty?'];
const SECTION_GESTURE = { about: 'present', experience: 'point', projects: 'flex', skills: 'flex', education: 'bow', contact: 'wave' };

const SECTION_LINES = {
    about: 'Allow me to introduce… Pranjal.',
    experience: 'Witness the conquests.',
    projects: 'The royal archives await.',
    skills: "The Emperor's arsenal. Choose wisely.",
    education: 'Yes, even emperors went to school.',
    contact: 'The portal is open. Connect with Pranjal!',
};

// side of the screen the mascot rides on for each section
const SECTION_SIDE = { home: 1, about: 0, experience: 1, projects: 0, skills: 1, education: 0, contact: 0 };
const AUTO_GAP_MS = 20000;
const GUTTER = 16;

const pick = (arr, last) => {
    let line;
    do line = arr[Math.floor(Math.random() * arr.length)];
    while (arr.length > 1 && line === last);
    return line;
};

export default function EmperorMascot() {
    const reduce = useReducedMotion();
    const canvasRef = useRef(null);
    const boxRef = useRef(null);
    const apiRef = useRef(null);
    const sideRef = useRef(1);
    const lastLine = useRef('');
    const lastAuto = useRef(0);
    const lastHover = useRef(0);
    const dismissals = useRef(0);
    const hideTimer = useRef(0);
    const seenSections = useRef(new Set(['home']));
    const hoveringRef = useRef(false);

    const [hidden, setHidden] = useState(() => localStorage.getItem('emperor-hidden') === '1');
    const [desktop, setDesktop] = useState(() => window.matchMedia('(min-width: 1024px)').matches);
    const [bubble, setBubble] = useState(null);
    const [onRight, setOnRight] = useState(true);
    const size = desktop ? 190 : 120;

    // ----- position (travel) -----
    const x = useMotionValue(-260);
    const sx = useSpring(x, { stiffness: 28, damping: 11, mass: 1.2 });
    const lift = useMotionValue(0);
    const sy = useSpring(lift, { stiffness: 70, damping: 12 });
    const { scrollY } = useScroll();
    const scrollVel = useVelocity(scrollY);

    const targetX = useCallback(
        (side, scroll = window.scrollY) => {
            const span = window.innerWidth - size - GUTTER * 2;
            const base = desktop ? GUTTER + side * span : window.innerWidth - size - 4;
            const drift = reduce ? 0 : Math.sin(scroll / 260) * (desktop ? 28 : 8);
            return Math.max(4, Math.min(window.innerWidth - size - 4, base + drift));
        },
        [desktop, size, reduce]
    );

    useEffect(() => {
        const mq = window.matchMedia('(min-width: 1024px)');
        const onChange = () => setDesktop(mq.matches);
        mq.addEventListener('change', onChange);
        const onResize = () => x.set(targetX(sideRef.current));
        window.addEventListener('resize', onResize);
        return () => {
            mq.removeEventListener('change', onChange);
            window.removeEventListener('resize', onResize);
        };
    }, [targetX, x]);

    const chaseUntil = useRef(0);
    const chasing = () => Date.now() < chaseUntil.current;
    useMotionValueEvent(scrollY, 'change', (v) => !chasing() && x.set(targetX(sideRef.current, v)));
    useMotionValueEvent(scrollVel, 'change', (v) => {
        if (apiRef.current) apiRef.current.state.scrollVel = Math.max(-1, Math.min(1, v / 2500));
        if (!chasing()) lift.set(reduce ? 0 : -Math.min(Math.abs(v) / 70, 22));
    });
    useMotionValueEvent(sx, 'change', (v) => {
        const vel = sx.getVelocity();
        const api = apiRef.current;
        if (api) {
            api.state.vx = Math.max(-1, Math.min(1, vel / 700));
            sound.hover(Math.abs(vel) / 700);
            if (Math.abs(vel) > 40) api.state.facing = vel > 0 ? 1 : -1;
            else api.state.facing = v > window.innerWidth / 2 ? -1 : 1; // idle: face the page
        }
        const right = v > window.innerWidth / 2;
        setOnRight((prev) => (prev === right ? prev : right));
    });

    // ----- speech -----
    const say = useCallback((text, { auto = false } = {}) => {
        const now = Date.now();
        if (auto && (now - lastAuto.current < AUTO_GAP_MS || dismissals.current >= 2)) return;
        if (auto) lastAuto.current = now;
        lastLine.current = text;
        setBubble({ text, id: now });
        if (apiRef.current) apiRef.current.state.talking = true;
        clearTimeout(hideTimer.current);
        hideTimer.current = setTimeout(() => {
            setBubble(null);
            if (apiRef.current) apiRef.current.state.talking = false;
        }, Math.max(3200, text.length * 75));
    }, []);

    const dismiss = useCallback(() => {
        clearTimeout(hideTimer.current);
        setBubble(null);
        dismissals.current += 1; // two dismissals → no more unprompted lines
        if (apiRef.current) apiRef.current.state.talking = false;
    }, []);

    const poke = useCallback(() => {
        say(progress.get().roast && Math.random() < 0.6 ? pick(ROAST_POKES, lastLine.current) : pick(LINES, lastLine.current));
        sound.clank();
        if (progress.bump('pokes') >= 5) progress.unlock('poke');
        if (Math.random() < 0.5) apiRef.current?.trick();
        else apiRef.current?.gesture(pick(CLICK_GESTURES));
    }, [say]);

    // ----- three.js scene -----
    useEffect(() => {
        if (hidden || !canvasRef.current) return;
        let api;
        try {
            api = createEmperor(canvasRef.current, { reduceMotion: reduce });
        } catch {
            return; // no WebGL: quietly skip the mascot
        }
        api.setSize(size);
        apiRef.current = api;
        x.set(targetX(sideRef.current)); // fly in from the left
        const hello = setTimeout(() => say('Make way. The Emperor has arrived.', { auto: true }), 1400);
        return () => {
            clearTimeout(hello);
            api.dispose();
            apiRef.current = null;
        };
    }, [hidden, size, reduce, targetX, x, say]);

    // ----- sections: travel + one-time section lines -----
    useEffect(() => {
        if (hidden) return;
        const ids = Object.keys(SECTION_SIDE);
        const io = new IntersectionObserver(
            (entries) => {
                entries.forEach((e) => {
                    if (!e.isIntersecting) return;
                    const id = e.target.id;
                    if (sideRef.current !== SECTION_SIDE[id]) sound.whoosh();
                    sideRef.current = SECTION_SIDE[id];
                    if (!chasing()) x.set(targetX(sideRef.current));
                    if (!seenSections.current.has(id)) {
                        seenSections.current.add(id);
                        if (SECTION_GESTURE[id]) apiRef.current?.gesture(SECTION_GESTURE[id]);
                        say(SECTION_LINES[id], { auto: true });
                    }
                });
            },
            { rootMargin: '-45% 0px -50% 0px' }
        );
        ids.forEach((id) => {
            const el = document.getElementById(id);
            if (el) io.observe(el);
        });
        return () => io.disconnect();
    }, [hidden, targetX, x, say]);

    // ----- pointer: hit-test only the character, page stays clickable -----
    useEffect(() => {
        if (hidden) return;
        const toNdc = (e) => {
            const r = canvasRef.current?.getBoundingClientRect();
            if (!r) return null;
            const nx = ((e.clientX - r.left) / r.width) * 2 - 1;
            const ny = -((e.clientY - r.top) / r.height) * 2 + 1;
            if (Math.abs(nx) > 1 || Math.abs(ny) > 1) return null;
            return [nx, ny];
        };
        const isHit = (e) => {
            const p = toNdc(e);
            if (document.documentElement.dataset.journey === '1') return false;
            return !!(p && apiRef.current?.hitTest(p[0], p[1]));
        };
        const onMove = (e) => {
            const api = apiRef.current;
            const r = canvasRef.current?.getBoundingClientRect();
            if (api && r) {
                api.state.mouse.x = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / 600));
                api.state.mouse.y = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / 400));
            }
            if (chasing()) {
                x.set(Math.max(4, Math.min(window.innerWidth - size - 4, e.clientX - size / 2)));
                lift.set(Math.max(-window.innerHeight + size + 20, Math.min(0, e.clientY - window.innerHeight + size / 2)));
            }
            if (e.pointerType !== 'mouse') return;
            const hit = isHit(e);
            if (hit !== hoveringRef.current) {
                hoveringRef.current = hit;
                document.documentElement.style.cursor = hit ? 'pointer' : '';
                if (hit && Date.now() - lastHover.current > 9000 && !document.querySelector('[data-emperor-bubble]')) {
                    lastHover.current = Date.now();
                    say(pick(HOVER_LINES));
                }
            }
        };
        const onClick = (e) => {
            if (!isHit(e)) return;
            e.preventDefault();
            e.stopPropagation();
            poke();
        };
        const onKey = (e) => e.key === 'Escape' && dismiss();
        window.addEventListener('pointermove', onMove, { passive: true });
        window.addEventListener('click', onClick, true);
        window.addEventListener('keydown', onKey);
        return () => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('click', onClick, true);
            window.removeEventListener('keydown', onKey);
            document.documentElement.style.cursor = '';
        };
    }, [hidden, say, poke, dismiss]);

    // ----- easter-egg events -----
    useEffect(() => {
        if (hidden) return;
        const onSay = (e) => {
            say(e.detail.text);
            if (e.detail.gesture) apiRef.current?.gesture(e.detail.gesture);
        };
        const onRoyal = (e) => {
            if (apiRef.current) apiRef.current.state.royal = e.detail.on;
            apiRef.current?.trick();
        };
        let chaseTimer = 0;
        const onChase = () => {
            if (reduce) return;
            chaseUntil.current = Date.now() + 8000;
            sound.whoosh();
            say("Race you! Try to escape the Emperor's board.");
            apiRef.current?.trick();
            clearTimeout(chaseTimer);
            chaseTimer = setTimeout(() => {
                lift.set(0);
                x.set(targetX(sideRef.current));
                say('Too slow. As expected.');
                apiRef.current?.gesture('flex');
            }, 8000);
        };
        const onDizzy = () => {
            say('Whoa — easy! Royal motion sickness is real.');
            apiRef.current?.gesture('dizzy');
            sound.clank();
        };
        window.addEventListener('emperor:say', onSay);
        window.addEventListener('emperor:royal', onRoyal);
        window.addEventListener('emperor:chase', onChase);
        window.addEventListener('emperor:dizzy', onDizzy);
        return () => {
            clearTimeout(chaseTimer);
            window.removeEventListener('emperor:say', onSay);
            window.removeEventListener('emperor:royal', onRoyal);
            window.removeEventListener('emperor:chase', onChase);
            window.removeEventListener('emperor:dizzy', onDizzy);
        };
    }, [hidden, reduce, say, targetX, x, lift]);

    // ----- occasional surprise: swoop to the other side and back, with a trick -----
    useEffect(() => {
        if (hidden || reduce) return;
        const id = setInterval(() => {
            if (document.hidden) return;
            apiRef.current?.trick();
            if (desktop) {
                x.set(targetX(1 - sideRef.current));
                setTimeout(() => x.set(targetX(sideRef.current)), 2600);
            }
            say(pick(LINES, lastLine.current), { auto: true });
        }, 55000);
        return () => clearInterval(id);
    }, [hidden, reduce, desktop, targetX, x, say]);

    const hide = () => {
        localStorage.setItem('emperor-hidden', '1');
        setBubble(null);
        setHidden(true);
    };
    const summon = () => {
        localStorage.removeItem('emperor-hidden');
        dismissals.current = 0;
        setHidden(false);
    };

    if (hidden) {
        return (
            <motion.button
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                whileHover={{ scale: 1.1, rotate: -8 }}
                onClick={summon}
                aria-label="Summon the Emperor mascot"
                title="Summon the Emperor"
                className="fixed bottom-4 right-4 z-[80] w-11 h-11 rounded-full bg-neutral-900/80 backdrop-blur border border-neutral-700 hover:border-amber-400/70 text-amber-300 flex items-center justify-center shadow-xl"
            >
                <Crown className="w-5 h-5" />
            </motion.button>
        );
    }

    return (
        <motion.div
            ref={boxRef}
            className="emperor-mascot fixed left-0 bottom-2 z-[80] pointer-events-none"
            style={{ x: sx, y: sy, width: size, height: size }}
        >
            <AnimatePresence>
                {bubble && (
                    <motion.div
                        key={bubble.id}
                        data-emperor-bubble
                        role="status"
                        aria-live="polite"
                        initial={{ opacity: 0, y: 12, scale: 0.8 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.9 }}
                        transition={{ type: 'spring', stiffness: 380, damping: 24 }}
                        style={{ transformOrigin: onRight ? 'bottom right' : 'bottom left' }}
                        className={`pointer-events-auto absolute bottom-[88%] ${onRight ? 'right-2' : 'left-2'} w-max max-w-[min(250px,70vw)] rounded-2xl ${onRight ? 'rounded-br-sm' : 'rounded-bl-sm'} bg-white text-black pl-4 pr-8 py-3 text-sm font-semibold leading-snug shadow-[0_10px_40px_rgba(0,0,0,0.6)]`}
                    >
                        <span className="block text-[9px] uppercase tracking-[0.25em] text-amber-600 mb-0.5">The Emperor</span>
                        {bubble.text}
                        <button
                            onClick={dismiss}
                            aria-label="Dismiss message"
                            className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full hover:bg-black/10 flex items-center justify-center"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            <canvas ref={canvasRef} aria-hidden className="w-full h-full block" />

            {/* keyboard + screen-reader access, and a way to send the mascot away */}
            <div className="absolute bottom-0 right-1 flex gap-1 pointer-events-auto opacity-40 hover:opacity-100 focus-within:opacity-100 transition-opacity">
                <button
                    onClick={poke}
                    className="sr-only focus:not-sr-only focus:px-2 focus:py-1 focus:rounded-full focus:bg-white focus:text-black focus:text-xs"
                >
                    Talk to the Emperor
                </button>
                <button
                    onClick={hide}
                    aria-label="Hide the Emperor mascot"
                    title="Hide mascot"
                    className="w-6 h-6 rounded-full bg-neutral-900/80 border border-neutral-700 text-neutral-300 hover:text-white flex items-center justify-center"
                >
                    <X className="w-3 h-3" />
                </button>
            </div>
        </motion.div>
    );
}
