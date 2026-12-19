import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { List, ChevronsDown, Trophy } from 'lucide-react';
import { createJourney, STAGES } from './emperor/journey';
import { sound } from './emperor/sound';

const hex = (c) => '#' + c.toString(16).padStart(6, '0');

// Which world each role belongs to (chronological journey)
const stageOf = (org) =>
    /Freelance|Brand campaigns/i.test(org) ? 3
        : /Zyra|Unfiltrr/i.test(org) ? 2
            : /Elite|Nexora|Lehzaaa/i.test(org) ? 1
                : 0;
const startOf = (d) => {
    const m = d.match(/(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\w* (\d{4})/);
    if (!m) return 99999;
    return Number(m[2]) * 12 + 'JanFebMarAprMayJunJulAugSepOctNovDec'.indexOf(m[1]) / 3;
};

const CareerJourney = ({ items, onListView }) => {
    const milestones = useMemo(
        () => [...items].map((it) => ({ ...it, stage: stageOf(it.org) })).sort((a, b) => a.stage - b.stage || startOf(a.date) - startOf(b.date)),
        [items]
    );
    const n = milestones.length;
    const wrapRef = useRef(null);
    const canvasRef = useRef(null);
    const apiRef = useRef(null);
    const [idx, setIdx] = useState(0);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        let api;
        try {
            api = createJourney(canvasRef.current, {
                milestones,
                mobile: window.matchMedia('(max-width: 767px), (pointer: coarse)').matches,
                onMilestone: (i) => {
                    setIdx(i);
                    sound.blip();
                },
            });
        } catch {
            setFailed(true);
            return;
        }
        apiRef.current = api;
        const io = new IntersectionObserver(([e]) => api.setActive(e.isIntersecting), { rootMargin: '100px' });
        io.observe(wrapRef.current);
        document.documentElement.dataset.journey = '';
        const onScroll = () => {
            const r = wrapRef.current.getBoundingClientRect();
            api.setProgress(-r.top / Math.max(1, r.height - window.innerHeight));
            const inside = r.top < window.innerHeight * 0.5 && r.bottom > window.innerHeight * 0.5;
            if (inside) document.documentElement.dataset.journey = '1';
            else delete document.documentElement.dataset.journey;
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
        return () => {
            io.disconnect();
            window.removeEventListener('scroll', onScroll);
            delete document.documentElement.dataset.journey;
            api.dispose();
        };
    }, [milestones]);

    useEffect(() => {
        if (failed) onListView();
    }, [failed, onListView]);


    const jumpTo = (i) => {
        const el = wrapRef.current;
        const top = el.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: top + (i / (n - 1)) * (el.offsetHeight - window.innerHeight), behavior: 'smooth' });
    };
    const skip = () => {
        const el = wrapRef.current;
        window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + el.offsetHeight - 80, behavior: 'smooth' });
    };

    const m = milestones[idx];
    const st = STAGES[m.stage];
    const accent = hex(st.color);

    return (
        <div ref={wrapRef} className="relative w-full" style={{ height: `${n * 75 + 100}vh` }}>
            <div className="sticky top-0 h-screen w-full overflow-hidden rounded-none md:rounded-3xl">
                <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" aria-hidden />
                <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(0,0,0,0.75)_100%)]" />
                <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black to-transparent" />
                <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black to-transparent" />

                {/* stage banner */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={st.id}
                        initial={{ opacity: 0, y: -16, letterSpacing: '0.8em' }}
                        animate={{ opacity: 1, y: 0, letterSpacing: '0.4em' }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.7 }}
                        className="absolute top-20 sm:top-24 inset-x-0 text-center pointer-events-none"
                    >
                        <p className="text-[10px] sm:text-xs uppercase" style={{ color: accent }}>Stage {['I', 'II', 'III', 'IV'][m.stage]}</p>
                        <p className="text-lg sm:text-2xl font-black uppercase tracking-[0.2em] text-white">{st.name}</p>
                    </motion.div>
                </AnimatePresence>

                {/* mission card */}
                <AnimatePresence mode="wait">
                    <motion.article
                        key={idx}
                        initial={{ opacity: 0, x: -40, filter: 'blur(10px)', rotateY: -15 }}
                        animate={{ opacity: 1, x: 0, filter: 'blur(0px)', rotateY: 0 }}
                        exit={{ opacity: 0, x: 30, filter: 'blur(8px)' }}
                        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                        style={{ transformPerspective: 900, borderColor: accent + '55', boxShadow: `0 0 50px -15px ${accent}` }}
                        className="absolute left-3 right-3 bottom-4 sm:left-8 sm:right-auto sm:bottom-auto sm:top-1/2 sm:-translate-y-1/2 sm:w-[400px] max-h-[46vh] sm:max-h-[70vh] overflow-y-auto rounded-3xl border bg-black/70 backdrop-blur-xl p-5 sm:p-6"
                    >
                        <p className="font-mono text-[10px] tracking-[0.25em] uppercase" style={{ color: accent }}>
                            Mission {String(idx + 1).padStart(2, '0')} / {String(n).padStart(2, '0')} · {m.date}
                        </p>
                        <h3 className="text-xl sm:text-2xl font-black mt-1 leading-tight">{m.role}</h3>
                        <p className="text-neutral-400 text-sm mb-3">{m.org}</p>
                        <p className="text-sm text-neutral-200 leading-relaxed mb-3">{m.text}</p>
                        <ul className="space-y-1.5 mb-3 hidden sm:block">
                            {m.points.map((pt, i) => (
                                <motion.li key={pt} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 + i * 0.08 }} className="flex gap-2 text-xs text-neutral-400 leading-relaxed">
                                    <span className="mt-1.5 w-1 h-1 rounded-full shrink-0" style={{ background: accent }} />
                                    {pt}
                                </motion.li>
                            ))}
                        </ul>
                        {m.clients && (
                            <div className="flex flex-wrap gap-1.5 mb-3">
                                {m.clients.map((c, i) => (
                                    <motion.span key={c} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.3 + i * 0.05 }} className="px-2 py-0.5 rounded-full bg-white text-black text-[11px] font-semibold">
                                        {c}
                                    </motion.span>
                                ))}
                            </div>
                        )}
                        <motion.p initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.5 }} className="flex items-center gap-2 text-[11px] uppercase tracking-widest" style={{ color: accent }}>
                            <Trophy className="w-3.5 h-3.5" /> Checkpoint trophy unlocked
                        </motion.p>
                    </motion.article>
                </AnimatePresence>

                {/* progress rail */}
                <nav aria-label="Career milestones" className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 flex flex-col gap-2">
                    {milestones.map((ms, i) => (
                        <button
                            key={i}
                            onClick={() => jumpTo(i)}
                            aria-label={`Mission ${i + 1}: ${ms.role}, ${ms.org}`}
                            aria-current={i === idx ? 'step' : undefined}
                            className="group relative flex items-center justify-end"
                        >
                            <span className="hidden md:block absolute right-6 whitespace-nowrap text-[11px] text-white/0 group-hover:text-white/80 transition-colors">{ms.org}</span>
                            <motion.span
                                animate={{ scale: i === idx ? 1.6 : 1, opacity: i <= idx ? 1 : 0.35 }}
                                className="block w-2.5 h-2.5 rounded-full"
                                style={{ background: hex(STAGES[ms.stage].color), boxShadow: i === idx ? `0 0 12px ${hex(STAGES[ms.stage].color)}` : 'none' }}
                            />
                        </button>
                    ))}
                </nav>

                {/* controls */}
                <div className="absolute bottom-4 right-4 sm:right-8 hidden sm:flex gap-2">
                    <button onClick={onListView} className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-black/60 border border-white/15 text-xs text-white/80 hover:text-white hover:border-white/40">
                        <List className="w-3.5 h-3.5" /> List view
                    </button>
                    <button onClick={skip} className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-black/60 border border-white/15 text-xs text-white/80 hover:text-white hover:border-white/40">
                        <ChevronsDown className="w-3.5 h-3.5" /> Skip journey
                    </button>
                </div>
                <div className="absolute top-36 left-3 flex gap-2 sm:hidden">
                    <button onClick={onListView} aria-label="List view" className="w-9 h-9 rounded-full bg-black/60 border border-white/15 flex items-center justify-center"><List className="w-4 h-4" /></button>
                    <button onClick={skip} aria-label="Skip journey" className="w-9 h-9 rounded-full bg-black/60 border border-white/15 flex items-center justify-center"><ChevronsDown className="w-4 h-4" /></button>
                </div>
            </div>
        </div>
    );
};

export default CareerJourney;
