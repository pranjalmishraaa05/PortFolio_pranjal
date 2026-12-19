import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, ChevronUp, Crown, X } from 'lucide-react';
import { createRun } from './run';
import { SECTIONS } from './data';
import { progress, useProgress } from './progress';
import { sound } from '../emperor/sound';

const GATES = SECTIONS.filter((s) => s.id !== 'home');

const EmperorRun = ({ onClose, onWarp }) => {
    const canvasRef = useRef(null);
    const apiRef = useRef(null);
    const [phase, setPhase] = useState('ready');
    const [score, setScore] = useState({ crowns: 0, dist: 0 });
    const [gate, setGate] = useState(null);
    const { best } = useProgress();
    const lastCrowns = useRef(0);

    useEffect(() => {
        let api;
        try {
            api = createRun(canvasRef.current, {
                mobile: window.matchMedia('(pointer: coarse)').matches,
                gates: GATES,
                onScore: (crowns, dist) => {
                    setScore((s) => (s.crowns === crowns && s.dist === dist ? s : { crowns, dist }));
                    if (crowns > lastCrowns.current) sound.blip();
                    lastCrowns.current = crowns;
                    if (crowns >= 10) progress.unlock('runner');
                },
                onGate: (section) => {
                    sound.whoosh();
                    setGate(section);
                    setTimeout(() => setGate((g) => (g === section ? null : g)), 3200);
                },
                onOver: (crowns) => {
                    sound.clank();
                    if (crowns > progress.get().best) progress.set('best', crowns);
                    setPhase('over');
                },
            });
        } catch {
            onClose();
            return;
        }
        apiRef.current = api;
        return () => api.dispose();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const start = () => {
        setGate(null);
        setPhase('play');
        apiRef.current?.start();
    };

    useEffect(() => {
        const onKey = (e) => {
            const api = apiRef.current;
            if (!api) return;
            const k = e.key.toLowerCase();
            if (k === 'escape') return onClose();
            if (['arrowleft', 'a'].includes(k)) api.left();
            else if (['arrowright', 'd'].includes(k)) api.right();
            else if (['arrowup', 'w', ' '].includes(k)) {
                if (phase !== 'play') start();
                else api.jump();
            } else if (k === 'enter' && phase !== 'play') start();
            else return;
            e.preventDefault();
            e.stopPropagation();
        };
        window.addEventListener('keydown', onKey, true);
        return () => window.removeEventListener('keydown', onKey, true);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [phase]);

    // swipe controls
    const touch = useRef(null);
    const onTouchStart = (e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY });
    const onTouchEnd = (e) => {
        const s = touch.current;
        touch.current = null;
        if (!s || phase !== 'play' || e.target.closest('button')) return;
        const dx = e.changedTouches[0].clientX - s.x;
        const dy = e.changedTouches[0].clientY - s.y;
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) return apiRef.current?.jump();
        if (Math.abs(dx) > Math.abs(dy)) (dx < 0 ? apiRef.current?.left() : apiRef.current?.right());
        else if (dy < 0) apiRef.current?.jump();
    };

    const ctrl = 'w-14 h-14 rounded-2xl bg-white/10 border border-white/20 backdrop-blur flex items-center justify-center active:scale-90 active:bg-white/25 transition';

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="dialog"
            aria-modal="true"
            aria-label="Emperor Run mini-game"
            className="fixed inset-0 z-[215] bg-black select-none"
            onTouchStart={onTouchStart}
            onTouchEnd={onTouchEnd}
        >
            <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block touch-none" />

            {/* HUD */}
            <div className="absolute top-4 left-4 right-4 flex items-start justify-between pointer-events-none">
                <div className="flex gap-3">
                    <div className="px-4 py-2 rounded-2xl bg-black/60 border border-amber-300/30 text-amber-200 font-black text-xl flex items-center gap-2">
                        <Crown className="w-5 h-5" /> {score.crowns}
                    </div>
                    <div className="px-4 py-2 rounded-2xl bg-black/60 border border-white/10 text-white/80 font-mono text-sm self-center">
                        {score.dist} m · best {best}
                    </div>
                </div>
                <button onClick={onClose} aria-label="Exit game" className="pointer-events-auto w-10 h-10 rounded-full bg-black/60 border border-white/20 flex items-center justify-center hover:bg-white hover:text-black transition-colors">
                    <X className="w-4 h-4" />
                </button>
            </div>

            {/* gate card */}
            <AnimatePresence>
                {gate && phase === 'play' && (
                    <motion.div
                        key={gate.id}
                        initial={{ opacity: 0, y: -20, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="absolute top-20 left-1/2 -translate-x-1/2 w-[min(90vw,380px)] rounded-2xl bg-black/70 border border-violet-400/40 backdrop-blur p-4 text-center shadow-[0_0_40px_rgba(155,108,255,0.35)]"
                    >
                        <p className="text-[10px] uppercase tracking-[0.3em] text-violet-300">Gate reached · {gate.label}</p>
                        <p className="text-sm text-white mt-1">{gate.fact}</p>
                        <button onClick={() => onWarp(gate.id)} className="mt-3 text-xs px-3 py-1.5 rounded-full bg-white text-black font-semibold">
                            Visit {gate.label} →
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* start / game over */}
            <AnimatePresence>
                {phase !== 'play' && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 1.05 }}
                        className="absolute inset-0 flex items-center justify-center p-6 bg-black/40"
                    >
                        <div className="max-w-md w-full text-center rounded-3xl bg-black/70 border border-white/10 backdrop-blur-xl p-7">
                            <p className="text-[10px] uppercase tracking-[0.4em] text-amber-300 mb-2">{phase === 'over' ? 'Wipe-out' : 'Secret mini-game'}</p>
                            <h2 className="text-4xl font-black tracking-tight mb-3">{phase === 'over' ? `${score.crowns} crowns` : 'EMPEROR RUN'}</h2>
                            <p className="text-neutral-400 text-sm mb-5">
                                {phase === 'over'
                                    ? score.crowns >= best && score.crowns > 0 ? 'New personal best. The Emperor is mildly impressed.' : 'The crystals win this round. Again?'
                                    : 'Surf the empire. Dodge the crystals, collect crowns and fly through the gates to discover each section.'}
                            </p>
                            <ul className="text-xs text-neutral-400 grid grid-cols-2 gap-2 mb-6 text-left">
                                <li><kbd className="text-white">← →</kbd> / <kbd className="text-white">A D</kbd> switch lanes</li>
                                <li><kbd className="text-white">↑</kbd> / <kbd className="text-white">Space</kbd> jump</li>
                                <li>Touch: swipe or use the buttons</li>
                                <li><kbd className="text-white">Esc</kbd> exit</li>
                            </ul>
                            <button autoFocus onClick={start} className="w-full py-3 rounded-2xl bg-white text-black font-bold hover:bg-amber-200 transition-colors">
                                {phase === 'over' ? 'Ride again' : 'Start riding'}
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* on-screen controls (touch) */}
            {phase === 'play' && (
                <div className="absolute bottom-6 inset-x-0 flex justify-between px-6 [@media(pointer:fine)]:hidden">
                    <button aria-label="Move left" className={ctrl} onTouchStart={(e) => { e.stopPropagation(); apiRef.current?.left(); }}><ChevronLeft /></button>
                    <button aria-label="Jump" className={ctrl} onTouchStart={(e) => { e.stopPropagation(); apiRef.current?.jump(); }}><ChevronUp /></button>
                    <button aria-label="Move right" className={ctrl} onTouchStart={(e) => { e.stopPropagation(); apiRef.current?.right(); }}><ChevronRight /></button>
                </div>
            )}
        </motion.div>
    );
};

export default EmperorRun;
