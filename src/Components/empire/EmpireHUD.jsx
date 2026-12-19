import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Crown, MessageCircle, Radar, Trophy, X } from 'lucide-react';
import CommandCenter from './CommandCenter';
import AskPranjal from './AskPranjal';
import Vault from './Vault';
import { CROWN_IDS, progress, useProgress } from './progress';
import { SECTIONS } from './data';
import { sound } from '../emperor/sound';

const EmperorRun = lazy(() => import('./EmperorRun'));

const say = (text, gesture) => window.dispatchEvent(new CustomEvent('emperor:say', { detail: { text, gesture } }));
const isTyping = (t) => t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));

/* ---------- mount a node at the end of / inside a section ---------- */
const useSectionSlot = (id, className) => {
    const [node, setNode] = useState(null);
    useEffect(() => {
        const host = document.getElementById(id);
        if (!host) return;
        const el = document.createElement('div');
        el.className = className;
        host.appendChild(el);
        setNode(el);
        return () => el.remove();
    }, [id, className]);
    return node;
};

/* ---------- hidden crowns ---------- */
const CROWN_SPOTS = {
    home: { top: '20%', left: '47%' },
    about: { bottom: '7%', left: '4%' },
    experience: { top: '10%', right: '6%' },
    projects: { top: '38%', left: '1.5%' },
    education: { bottom: '10%', right: '7%' },
};

const HiddenCrown = ({ id, collected }) => {
    const slot = useSectionSlot(id, 'contents');
    const [burst, setBurst] = useState(false);
    if (!slot || (collected && !burst)) return null;
    return createPortal(
        <motion.button
            type="button"
            aria-label="Hidden crown — collect it"
            title="A hidden crown!"
            style={{ position: 'absolute', zIndex: 30, ...CROWN_SPOTS[id] }}
            animate={burst ? { scale: 2.6, opacity: 0, rotate: 40 } : { scale: [1, 1.25, 1], opacity: [0.35, 0.8, 0.35] }}
            transition={burst ? { duration: 0.6 } : { duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
            onAnimationComplete={() => burst && setBurst(false)}
            whileHover={{ scale: 1.4, opacity: 1 }}
            onClick={() => {
                setBurst(true);
                progress.collectCrown(id);
                const n = progress.get().crowns.length;
                say(n >= CROWN_IDS.length ? 'All five crowns! The Vault opens for you. Press C.' : `A crown! ${CROWN_IDS.length - n} more hidden in my empire.`, 'flex');
            }}
            className="p-1.5 text-amber-300 drop-shadow-[0_0_10px_rgba(255,200,90,0.9)]"
        >
            <Crown className="w-5 h-5" />
        </motion.button>,
        slot
    );
};

/* ---------- section portals ---------- */
const PORTAL_CHAIN = ['home', 'about', 'experience', 'projects', 'skills', 'education', 'contact'];
const labelOf = (id) => SECTIONS.find((s) => s.id === id)?.label;

const SectionPortal = ({ from, to, onWarp }) => {
    const slot = useSectionSlot(from, 'relative z-20 flex justify-center py-10');
    if (!slot) return null;
    return createPortal(
        <motion.button
            type="button"
            onClick={(e) => onWarp(to, e.clientX, e.clientY)}
            initial={{ opacity: 0, scale: 0.6 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            whileHover="hover"
            className="group flex flex-col items-center gap-3"
            aria-label={`Portal to ${labelOf(to)}`}
        >
            <span className="relative w-16 h-16 sm:w-20 sm:h-20">
                <span className="absolute -inset-2 rounded-full bg-[conic-gradient(from_0deg,#9b6cff,#7cf3ff,#ffd54a,#9b6cff)] animate-[spin_4s_linear_infinite] blur-[6px] opacity-60 group-hover:opacity-100 transition-opacity" />
                <span className="absolute inset-0 rounded-full bg-[conic-gradient(from_180deg,#9b6cff,#7cf3ff,#ffd54a,#9b6cff)] animate-[spin_3s_linear_infinite_reverse]" />
                <span className="absolute inset-[3px] rounded-full bg-[radial-gradient(circle,#1a0b2e_0%,#000_70%)]" />
                <motion.span variants={{ hover: { scale: 1.2, rotate: 180 } }} className="absolute inset-[30%] rounded-full border border-dashed border-cyan-200/60" />
            </span>
            <span className="text-[10px] uppercase tracking-[0.3em] text-neutral-500 group-hover:text-white transition-colors">
                Portal → {labelOf(to)}
            </span>
        </motion.button>,
        slot
    );
};

/* ---------- toasts ---------- */
const Toaster = () => {
    const [items, setItems] = useState([]);
    useEffect(() => {
        const on = (e) => {
            const id = Date.now() + Math.random();
            setItems((l) => [...l.slice(-2), { id, ...e.detail }]);
            setTimeout(() => setItems((l) => l.filter((t) => t.id !== id)), 4200);
        };
        window.addEventListener('empire:toast', on);
        return () => window.removeEventListener('empire:toast', on);
    }, []);
    return (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-[230] flex flex-col gap-2 w-[min(92vw,360px)] pointer-events-none" aria-live="polite">
            <AnimatePresence>
                {items.map((t) => (
                    <motion.button
                        key={t.id}
                        layout
                        initial={{ opacity: 0, y: -24, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -12, scale: 0.95 }}
                        onClick={() => setItems((l) => l.filter((x) => x.id !== t.id))}
                        className="pointer-events-auto text-left flex gap-3 items-start rounded-2xl bg-black/85 backdrop-blur-xl border border-amber-300/40 px-4 py-3 shadow-[0_10px_40px_rgba(255,200,90,0.25)]"
                    >
                        {t.kind === 'crown' ? <Crown className="w-5 h-5 text-amber-300 shrink-0" /> : <Trophy className="w-5 h-5 text-amber-300 shrink-0" />}
                        <span>
                            <span className="block text-sm font-bold text-white">{t.title}</span>
                            <span className="block text-xs text-neutral-400">{t.desc}</span>
                        </span>
                        <X className="w-3.5 h-3.5 text-neutral-500 ml-auto shrink-0" />
                    </motion.button>
                ))}
            </AnimatePresence>
        </div>
    );
};

/* ---------- roast mode ---------- */
const ROAST = {
    fast: ['Speed-reading my résumé? Bold strategy.', "Slow down! The good bits aren't going anywhere.", 'Scrolling at warp speed without a portal? Amateur.'],
    idle: ['Still there? Even my cape got bored.', 'Blink twice if the portfolio left you speechless.', "Taking notes? Smart. Very smart."],
    rage: ["Clicking harder doesn't make it a button.", "That's not a button. I admire the commitment, though."],
    copy: ["Copying the Emperor's homework? Cite your sources.", 'Ctrl+C detected. Honestly? Flattered.'],
    back: ["Oh, you're back. I wasn't worried. At all.", 'Welcome back. I guarded the portfolio while you were gone.'],
    resize: ["Resizing the window won't make me smaller. I'm royalty."],
    top: ["Back to the top? Couldn't get enough of the hero, huh?"],
};
const pickLine = (arr) => arr[Math.floor(Math.random() * arr.length)];

const useRoast = (on) => {
    useEffect(() => {
        if (!on) return;
        let last = 0;
        const roast = (kind) => {
            const now = Date.now();
            if (now - last < 9000) return;
            last = now;
            say(pickLine(ROAST[kind]), kind === 'rage' ? 'point' : kind === 'back' ? 'wave' : undefined);
        };
        let lastY = window.scrollY;
        let lastT = performance.now();
        const onScroll = () => {
            const now = performance.now();
            const v = Math.abs(window.scrollY - lastY) / Math.max(1, now - lastT);
            if (v > 4.5) roast('fast');
            if (window.scrollY < 50 && lastY > 2500) roast('top');
            lastY = window.scrollY;
            lastT = now;
            resetIdle();
        };
        let idle = 0;
        const resetIdle = () => {
            clearTimeout(idle);
            idle = setTimeout(() => roast('idle'), 25000);
        };
        let clicks = [];
        const onClick = (e) => {
            resetIdle();
            if (e.target.closest('a,button,input,[role=button]')) return;
            const now = Date.now();
            clicks = [...clicks.filter((c) => now - c < 700), now];
            if (clicks.length >= 3) {
                clicks = [];
                roast('rage');
            }
        };
        const onCopy = () => roast('copy');
        const onVis = () => !document.hidden && roast('back');
        let rz = 0;
        const onResize = () => {
            clearTimeout(rz);
            rz = setTimeout(() => roast('resize'), 400);
        };
        resetIdle();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('click', onClick);
        window.addEventListener('pointermove', resetIdle, { passive: true });
        document.addEventListener('copy', onCopy);
        document.addEventListener('visibilitychange', onVis);
        window.addEventListener('resize', onResize);
        return () => {
            clearTimeout(idle);
            clearTimeout(rz);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('click', onClick);
            window.removeEventListener('pointermove', resetIdle);
            document.removeEventListener('copy', onCopy);
            document.removeEventListener('visibilitychange', onVis);
            window.removeEventListener('resize', onResize);
        };
    }, [on]);
};

/* ---------- host ---------- */
export default function EmpireHUD() {
    const reduce = useReducedMotion();
    const p = useProgress();
    const [open, setOpen] = useState(null); // 'command' | 'ask' | 'vault' | 'game'
    const [warp, setWarp] = useState(null);
    const openRef = useRef(open);
    openRef.current = open;

    useRoast(p.roast);

    const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'instant', block: 'start' });

    const doWarp = useCallback(
        (target, x = window.innerWidth / 2, y = window.innerHeight / 2) => {
            setOpen(null);
            const n = progress.bump('portals');
            if (n >= 3) progress.unlock('portal');
            sound.whoosh();
            if (reduce) return scrollTo(target);
            setWarp({ target, x, y, phase: 'in', id: Date.now() });
        },
        [reduce]
    );

    const toggleRoast = useCallback(() => {
        const on = !progress.get().roast;
        progress.set('roast', on);
        if (on) progress.unlock('roast');
        say(on ? 'ROAST MODE: ON. Nothing you do will go unnoticed.' : 'Roast Mode off. I will now pretend to be polite.', on ? 'flex' : 'bow');
    }, []);

    const openPanel = useCallback((name) => {
        setOpen(name);
        if (name === 'command') progress.unlock('command');
        sound.blip();
    }, []);

    // keys: C = command center, R = roast; triple-click the logo on touch devices
    useEffect(() => {
        const onKey = (e) => {
            if (openRef.current || isTyping(e.target) || e.metaKey || e.ctrlKey || e.altKey || e.repeat) return;
            const k = e.key.toLowerCase();
            if (k === 'c') openPanel('command');
            if (k === 'r') toggleRoast();
        };
        let taps = [];
        const onLogo = (e) => {
            if (!e.target.closest('nav a[href="/"]')) return;
            const now = Date.now();
            taps = [...taps.filter((t) => now - t < 900), now];
            if (taps.length >= 3) {
                taps = [];
                openPanel('command');
            }
        };
        window.addEventListener('keydown', onKey);
        window.addEventListener('click', onLogo);
        return () => {
            window.removeEventListener('keydown', onKey);
            window.removeEventListener('click', onLogo);
        };
    }, [openPanel, toggleRoast]);

    // explorer badge
    useEffect(() => {
        const io = new IntersectionObserver(
            (entries) =>
                entries.forEach((e) => {
                    if (e.isIntersecting && progress.addSection(e.target.id) >= SECTIONS.length) progress.unlock('explorer');
                }),
            { rootMargin: '-40% 0px -55% 0px' }
        );
        SECTIONS.forEach((s) => {
            const el = document.getElementById(s.id);
            if (el) io.observe(el);
        });
        return () => io.disconnect();
    }, []);

    // lock page scroll behind full-screen panels
    useEffect(() => {
        document.documentElement.style.overflow = open ? 'hidden' : '';
        return () => (document.documentElement.style.overflow = '');
    }, [open]);

    const launcher = 'empire-launcher fixed z-[105] w-10 h-10 rounded-full bg-black/60 backdrop-blur-xl border border-white/10 hover:border-white/40 text-neutral-300 hover:text-white flex items-center justify-center transition-colors';

    return (
        <>
            {CROWN_IDS.map((id) => (
                <HiddenCrown key={id} id={id} collected={p.crowns.includes(id)} />
            ))}
            {PORTAL_CHAIN.map((from, i) => (
                <SectionPortal key={from} from={from} to={PORTAL_CHAIN[(i + 1) % PORTAL_CHAIN.length]} onWarp={doWarp} />
            ))}

            <motion.button initial={{ scale: 0 }} animate={{ scale: 1 }} whileHover={{ scale: 1.08 }} onClick={() => openPanel('ask')} aria-label="Ask Pranjal — FAQ assistant" title="Ask Pranjal" className={`${launcher} bottom-16 left-4 lg:bottom-auto lg:left-auto lg:top-[4.5rem] lg:right-6`}>
                <MessageCircle className="w-4 h-4" />
            </motion.button>
            <motion.button initial={{ scale: 0 }} animate={{ scale: 1 }} whileHover={{ scale: 1.08, rotate: 90 }} onClick={() => openPanel('command')} aria-label="Open the Emperor Command Center" title="Command Center (C)" className={`${launcher} bottom-28 left-4 lg:bottom-auto lg:left-auto lg:top-[7.5rem] lg:right-6 opacity-60 hover:opacity-100`}>
                <Radar className="w-4 h-4" />
            </motion.button>

            <Toaster />

            <AnimatePresence>
                {open === 'command' && (
                    <CommandCenter key="cc" onClose={() => setOpen(null)} onWarp={doWarp} onLaunch={openPanel} roast={p.roast} onToggleRoast={toggleRoast} />
                )}
                {open === 'ask' && <AskPranjal key="ask" onClose={() => setOpen(null)} />}
                {open === 'vault' && <Vault key="vault" onClose={() => setOpen(null)} />}
                {open === 'game' && (
                    <Suspense key="game" fallback={<div className="fixed inset-0 z-[215] bg-black" />}>
                        <EmperorRun onClose={() => setOpen(null)} onWarp={(id) => doWarp(id)} />
                    </Suspense>
                )}
            </AnimatePresence>

            {/* multiverse warp transition */}
            <AnimatePresence>
                {warp && (
                    <motion.div
                        key={warp.id}
                        aria-hidden
                        className="fixed inset-0 z-[240] pointer-events-none overflow-hidden"
                        initial={{ clipPath: `circle(0% at ${warp.x}px ${warp.y}px)` }}
                        animate={warp.phase === 'in' ? { clipPath: `circle(150% at ${warp.x}px ${warp.y}px)` } : { opacity: 0, scale: 1.15 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: warp.phase === 'in' ? 0.55 : 0.6, ease: [0.7, 0, 0.3, 1] }}
                        onAnimationComplete={() => {
                            if (warp.phase === 'in') {
                                scrollTo(warp.target);
                                setWarp((w) => w && { ...w, phase: 'out' });
                            } else setWarp(null);
                        }}
                    >
                        <div className="absolute inset-0 bg-[#07020f]" />
                        <div className="absolute left-1/2 top-1/2 w-[200vmax] h-[200vmax] -ml-[100vmax] -mt-[100vmax] bg-[conic-gradient(from_0deg,#9b6cff33,#7cf3ff22,#ffd54a33,#9b6cff33)] animate-[spin_1.2s_linear_infinite]" />
                        <div className="absolute inset-0 bg-[radial-gradient(circle,transparent_0%,#07020f_65%)]" />
                        <p className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-xs uppercase tracking-[0.6em] text-cyan-100">
                            Warping to {labelOf(warp.target)}
                        </p>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}
