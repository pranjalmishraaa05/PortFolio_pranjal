import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { createIntro } from './emperor/intro';
import { sound } from './emperor/sound';

/* Full-screen cinematic opening (also reused for the secret "takeover"). */
const CinematicIntro = ({ onDone, line = 'Pranjal is the Ultimate Emperor God!', label = "Welcome to Pranjal's Empire" }) => {
    const canvasRef = useRef(null);
    const bubbleRef = useRef(null);
    const doneRef = useRef(false);
    const [showLine, setShowLine] = useState(false);
    const [showLabel, setShowLabel] = useState(false);

    const finish = () => {
        if (doneRef.current) return;
        doneRef.current = true;
        onDone();
    };

    useEffect(() => {
        let api;
        try {
            api = createIntro(canvasRef.current, {
                mobile: window.matchMedia('(max-width: 767px), (pointer: coarse)').matches,
                bubbleEl: bubbleRef.current,
                onCue: (c) => {
                    if (c === 'impact') {
                        sound.fanfare();
                        setShowLabel(true);
                    }
                    if (c === 'arrive') sound.whoosh();
                    if (c === 'trick') sound.clank();
                    if (c === 'line') setShowLine(true);
                    if (c === 'done') finish();
                },
            });
        } catch {
            finish(); // no WebGL — go straight to the site
            return;
        }
        const onKey = (e) => {
            if (['Escape', 'Enter', ' '].includes(e.key)) finish();
        };
        window.addEventListener('keydown', onKey);
        return () => {
            window.removeEventListener('keydown', onKey);
            api?.dispose();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div className="fixed inset-0 z-[200] bg-black overflow-hidden">
            <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" aria-hidden />

            {/* cinematic letterbox bars */}
            <motion.div initial={{ height: '50vh' }} animate={{ height: '9vh' }} transition={{ duration: 1.4, ease: [0.65, 0, 0.35, 1] }} className="absolute top-0 inset-x-0 bg-black z-10" />
            <motion.div initial={{ height: '50vh' }} animate={{ height: '9vh' }} transition={{ duration: 1.4, ease: [0.65, 0, 0.35, 1] }} className="absolute bottom-0 inset-x-0 bg-black z-10" />

            <AnimatePresence>
                {showLabel && (
                    <motion.p
                        initial={{ opacity: 0, letterSpacing: '1em' }}
                        animate={{ opacity: 1, letterSpacing: '0.5em' }}
                        transition={{ duration: 1.6, ease: 'easeOut' }}
                        className="absolute z-20 top-[14vh] inset-x-0 text-center text-[10px] sm:text-xs uppercase text-amber-200/80"
                    >
                        {label}
                    </motion.p>
                )}
            </AnimatePresence>

            {/* speech bubble follows the Emperor's head (positioned by the scene) */}
            <div ref={bubbleRef} className="group absolute top-0 left-0 z-20 pointer-events-none" style={{ transform: 'translate(-999px,-999px)' }}>
                <AnimatePresence>
                    {showLine && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.6, x: -10 }}
                            animate={{ opacity: 1, scale: 1, x: 0 }}
                            transition={{ type: 'spring', stiffness: 320, damping: 20 }}
                            style={{ translateY: '-50%' }}
                            className="absolute top-0 left-14 group-data-[side=left]:left-auto group-data-[side=left]:right-14 group-data-[side=center]:left-auto group-data-[side=center]:right-auto group-data-[side=center]:-translate-x-1/2 w-max max-w-[70vw] sm:max-w-sm rounded-2xl bg-white text-black px-5 py-3 shadow-[0_0_60px_rgba(255,200,90,0.35)]"
                        >
                            <span className="block text-[9px] uppercase tracking-[0.3em] text-amber-600 mb-0.5">The Emperor</span>
                            <span className="text-base sm:text-xl font-black leading-tight">{line}</span>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <motion.button
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
                onClick={finish}
                className="absolute z-30 bottom-[calc(9vh+16px)] right-5 sm:right-8 px-4 py-2 rounded-full border border-white/20 bg-black/50 backdrop-blur text-xs uppercase tracking-[0.25em] text-white/80 hover:text-white hover:border-white/60 transition-colors"
            >
                Skip intro →
            </motion.button>
        </div>
    );
};

export default CinematicIntro;
