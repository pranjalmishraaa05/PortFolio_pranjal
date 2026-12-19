import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { X, ExternalLink, KeyRound } from 'lucide-react';
import { FEATURED, MEDIA, SECRETS } from './data';
import { progress } from './progress';
import { sound } from '../emperor/sound';

const Vault = ({ onClose }) => {
    useEffect(() => {
        progress.unlock('vault');
        sound.clank();
        const onKey = (e) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    return (
        <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Secret Vault"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[214] bg-black overflow-y-auto text-white"
        >
            {/* vault door */}
            <div aria-hidden className="pointer-events-none fixed inset-0 z-10 flex">
                <motion.div initial={{ x: 0 }} animate={{ x: '-101%' }} transition={{ delay: 0.9, duration: 1.1, ease: [0.7, 0, 0.3, 1] }} className="w-1/2 h-full bg-gradient-to-r from-neutral-800 to-neutral-700 border-r border-black" />
                <motion.div initial={{ x: 0 }} animate={{ x: '101%' }} transition={{ delay: 0.9, duration: 1.1, ease: [0.7, 0, 0.3, 1] }} className="w-1/2 h-full bg-gradient-to-l from-neutral-800 to-neutral-700 border-l border-black" />
                <motion.div initial={{ rotate: 0, opacity: 1 }} animate={{ rotate: 270, opacity: 0 }} transition={{ rotate: { duration: 0.9, ease: 'easeInOut' }, opacity: { delay: 0.9, duration: 0.3 } }} className="absolute left-1/2 top-1/2 -ml-20 -mt-20 w-40 h-40 rounded-full border-[10px] border-amber-300/80 flex items-center justify-center">
                    <KeyRound className="w-10 h-10 text-amber-300" />
                </motion.div>
            </div>

            <div className="relative max-w-5xl mx-auto px-5 py-10">
                <div className="flex items-start justify-between gap-4 mb-8">
                    <div>
                        <p className="text-[10px] uppercase tracking-[0.4em] text-amber-300">Secret Vault · unlocked</p>
                        <h2 className="text-4xl sm:text-6xl font-black tracking-tighter mt-2">The Director's Cut</h2>
                        <p className="text-neutral-400 mt-2 max-w-xl">You found every hidden crown. Here's the bonus reel — the work behind the headline numbers.</p>
                    </div>
                    <button onClick={onClose} aria-label="Leave the vault" className="w-10 h-10 shrink-0 rounded-full border border-white/20 hover:bg-white hover:text-black flex items-center justify-center transition-colors">
                        <X className="w-4 h-4" />
                    </button>
                </div>

                <div className="grid sm:grid-cols-2 gap-4 mb-10">
                    {FEATURED.map((f, i) => (
                        <motion.article
                            key={f.title}
                            initial={{ opacity: 0, y: 30, rotateX: 15 }}
                            animate={{ opacity: 1, y: 0, rotateX: 0 }}
                            transition={{ delay: 1.6 + i * 0.12, duration: 0.7 }}
                            style={{ transformPerspective: 900 }}
                            whileHover={{ y: -6 }}
                            className="rounded-3xl border border-amber-300/20 bg-gradient-to-br from-amber-300/10 via-transparent to-transparent p-6"
                        >
                            <p className="text-[10px] uppercase tracking-[0.25em] text-amber-300/80">{f.org}</p>
                            <h3 className="text-xl font-bold mt-1 mb-2">{f.title}</h3>
                            <p className="text-sm text-neutral-300 leading-relaxed">{f.text}</p>
                        </motion.article>
                    ))}
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                    <section>
                        <h3 className="text-xs uppercase tracking-[0.3em] text-neutral-500 mb-3">Screening room</h3>
                        <ul className="space-y-2">
                            {MEDIA.map((m) => (
                                <li key={m.href}>
                                    <a href={m.href} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between gap-3 rounded-xl border border-white/10 px-4 py-3 hover:border-white/40 hover:bg-white/5 transition-colors">
                                        <span className="text-sm">{m.title}</span>
                                        <ExternalLink className="w-4 h-4 text-neutral-500" />
                                    </a>
                                </li>
                            ))}
                        </ul>
                    </section>
                    <section>
                        <h3 className="text-xs uppercase tracking-[0.3em] text-neutral-500 mb-3">The Emperor's codex</h3>
                        <ul className="space-y-1.5 text-sm">
                            {SECRETS.map(([k, v]) => (
                                <li key={k} className="flex gap-3">
                                    <kbd className="shrink-0 min-w-[3.5rem] text-center px-2 py-0.5 rounded bg-white/10 text-amber-200 font-mono text-xs">{k}</kbd>
                                    <span className="text-neutral-400">{v}</span>
                                </li>
                            ))}
                        </ul>
                        <p className="text-xs text-neutral-600 mt-4">Behind the empire: the Emperor, the intro and Emperor Run are built entirely in code with Three.js — no downloaded models — and every sound is synthesized in your browser.</p>
                    </section>
                </div>
            </div>
        </motion.div>
    );
};

export default Vault;
