import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
    X, Gamepad2, MessageCircle, Lock, Unlock, Flame, Crown, FileText, Navigation, Trophy, Sparkles,
    Clapperboard, MousePointerClick, Orbit, Wind, Radar, CircleDashed, Compass, Flag, Gem, KeyRound,
} from 'lucide-react';
import { BADGES, CROWN_IDS, useProgress } from './progress';
import { CLIENTS, FEATURED, SECTIONS, SKILL_GROUPS, STATS } from './data';

const BADGE_ICON = {
    intro: Clapperboard, poke: MousePointerClick, royal: Crown, gravity: Orbit, chase: Wind, konami: Gamepad2,
    command: Radar, portal: CircleDashed, explorer: Compass, ask: MessageCircle, roast: Flame, runner: Flag, crowns: Gem, vault: KeyRound,
};

const panel = 'relative rounded-2xl border border-cyan-300/20 bg-cyan-300/[0.03] p-4 sm:p-5 shadow-[inset_0_0_30px_rgba(124,243,255,0.06),0_0_30px_-10px_rgba(124,243,255,0.25)] overflow-hidden';
const holoBtn = 'group relative text-left rounded-xl border border-cyan-300/25 bg-black/40 px-3 py-2.5 hover:border-cyan-200 hover:bg-cyan-300/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-200 transition-colors';

const Panel = ({ title, icon: Icon, children, className = '', delay = 0 }) => (
    <motion.section
        initial={{ opacity: 0, y: 20, rotateX: 12 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
        style={{ transformPerspective: 900 }}
        className={`${panel} ${className}`}
    >
        <span aria-hidden className="absolute top-0 left-0 w-3 h-3 border-t border-l border-cyan-200/70" />
        <span aria-hidden className="absolute bottom-0 right-0 w-3 h-3 border-b border-r border-cyan-200/70" />
        <h3 className="flex items-center gap-2 text-[11px] uppercase tracking-[0.3em] text-cyan-200/90 mb-3">
            <Icon className="w-3.5 h-3.5" /> {title}
        </h3>
        {children}
    </motion.section>
);

const CommandCenter = ({ onClose, onWarp, onLaunch, roast, onToggleRoast }) => {
    const p = useProgress();
    const unlocked = Object.keys(p.badges).length;
    const vaultOpen = p.crowns.length >= CROWN_IDS.length;
    const firstRef = useRef(null);

    useEffect(() => {
        firstRef.current?.focus();
        const onKey = (e) => {
            if (e.key === 'Escape') onClose();
            const n = Number(e.key);
            if (n >= 1 && n <= 7 && !e.target.closest('input')) onWarp(SECTIONS[n - 1].id);
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose, onWarp]);

    return (
        <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Emperor Command Center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, scale: 1.03, filter: 'blur(8px)' }}
            transition={{ duration: 0.35 }}
            className="fixed inset-0 z-[210] bg-[#02040a]/95 backdrop-blur-md text-white overflow-y-auto"
        >
            {/* holographic backdrop */}
            <div aria-hidden className="pointer-events-none fixed inset-0 opacity-40 [background-image:linear-gradient(rgba(124,243,255,0.08)_1px,transparent_1px),linear-gradient(90deg,rgba(124,243,255,0.08)_1px,transparent_1px)] [background-size:40px_40px]" />
            <div aria-hidden className="pointer-events-none fixed inset-x-0 h-24 bg-gradient-to-b from-transparent via-cyan-300/10 to-transparent animate-[scan_5s_linear_infinite]" />
            <svg aria-hidden viewBox="0 0 200 200" className="pointer-events-none fixed -right-24 -top-24 w-[420px] h-[420px] opacity-30 animate-[spin_30s_linear_infinite]">
                <circle cx="100" cy="100" r="90" fill="none" stroke="#7cf3ff" strokeWidth="0.5" strokeDasharray="2 6" />
                <circle cx="100" cy="100" r="70" fill="none" stroke="#7cf3ff" strokeWidth="0.4" />
                <path d="M100 100 L190 100 A90 90 0 0 0 163 36 Z" fill="url(#sweep)" />
                <defs>
                    <linearGradient id="sweep"><stop offset="0" stopColor="#7cf3ff" stopOpacity="0.4" /><stop offset="1" stopColor="#7cf3ff" stopOpacity="0" /></linearGradient>
                </defs>
            </svg>

            <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-8">
                <header className="flex items-center justify-between gap-4 mb-6">
                    <div>
                        <p className="font-mono text-[10px] sm:text-xs text-cyan-300/80 tracking-widest">EMPEROR://COMMAND_CENTER · PRANJAL.EXE<span className="animate-pulse">_</span></p>
                        <h2 className="text-2xl sm:text-4xl font-black tracking-tight mt-1">Command Center</h2>
                    </div>
                    <button onClick={onClose} aria-label="Close Command Center" className="w-10 h-10 rounded-full border border-cyan-300/40 hover:bg-cyan-200 hover:text-black flex items-center justify-center transition-colors">
                        <X className="w-4 h-4" />
                    </button>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                    <Panel title="Warp navigation · keys 1–7" icon={Navigation} className="md:col-span-4">
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                            {SECTIONS.map((s, i) => (
                                <button key={s.id} ref={i === 0 ? firstRef : null} onClick={() => onWarp(s.id)} className={holoBtn}>
                                    <span className="font-mono text-[10px] text-cyan-300/70">0{i + 1}</span>
                                    <span className="block font-semibold">{s.label}</span>
                                    <span className="block text-[11px] text-neutral-400 leading-snug line-clamp-2">{s.fact}</span>
                                </button>
                            ))}
                            <Link to="/resume" onClick={onClose} className={holoBtn}>
                                <span className="font-mono text-[10px] text-cyan-300/70">CV</span>
                                <span className="block font-semibold">Full résumé</span>
                                <span className="block text-[11px] text-neutral-400">Open the /resume page</span>
                            </Link>
                        </div>
                    </Panel>

                    <Panel title="Modules" icon={Sparkles} className="md:col-span-2" delay={0.05}>
                        <div className="grid grid-cols-2 md:grid-cols-1 gap-2">
                            <button onClick={() => onLaunch('game')} className={holoBtn}><Gamepad2 className="inline w-4 h-4 mr-2 text-cyan-200" />Emperor Run</button>
                            <button onClick={() => onLaunch('ask')} className={holoBtn}><MessageCircle className="inline w-4 h-4 mr-2 text-cyan-200" />Ask Pranjal</button>
                            <button onClick={() => vaultOpen && onLaunch('vault')} aria-disabled={!vaultOpen} className={`${holoBtn} ${vaultOpen ? '' : 'opacity-60 cursor-not-allowed'}`}>
                                {vaultOpen ? <Unlock className="inline w-4 h-4 mr-2 text-amber-300" /> : <Lock className="inline w-4 h-4 mr-2" />}
                                Secret Vault {vaultOpen ? '' : `· ${p.crowns.length}/${CROWN_IDS.length} crowns`}
                            </button>
                            <button onClick={onToggleRoast} aria-pressed={roast} className={`${holoBtn} ${roast ? 'border-orange-400/70 bg-orange-500/10' : ''}`}>
                                <Flame className={`inline w-4 h-4 mr-2 ${roast ? 'text-orange-400' : 'text-cyan-200'}`} />Roast Mode {roast ? 'ON' : 'OFF'}
                            </button>
                        </div>
                    </Panel>

                    <Panel title="Dossier · from CV" icon={FileText} className="md:col-span-3" delay={0.1}>
                        <p className="text-sm text-neutral-300 mb-3">Script Writer · AI Content & Creative Strategy · BBA Entrepreneurship, Rishihood University (2024 – 2028)</p>
                        <div className="grid grid-cols-4 gap-2 mb-3">
                            {STATS.map((s) => (
                                <div key={s.label} className="rounded-lg bg-black/40 border border-cyan-300/15 p-2 text-center">
                                    <div className="text-lg sm:text-xl font-black text-cyan-100">{s.value}</div>
                                    <div className="text-[9px] uppercase tracking-wider text-neutral-500 leading-tight">{s.label}</div>
                                </div>
                            ))}
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                            {CLIENTS.map((c) => <span key={c} className="text-[11px] px-2 py-0.5 rounded bg-white/10 text-white">{c}</span>)}
                        </div>
                    </Panel>

                    <Panel title="Featured work" icon={Clapperboard} className="md:col-span-3" delay={0.15}>
                        <ul className="space-y-2">
                            {FEATURED.map((f) => (
                                <li key={f.title} className="text-sm">
                                    <span className="font-semibold text-white">{f.title}</span>
                                    <span className="text-neutral-500"> — {f.org}</span>
                                </li>
                            ))}
                        </ul>
                        <button onClick={() => onWarp('projects')} className="mt-3 text-xs text-cyan-200 hover:underline">Warp to projects →</button>
                    </Panel>

                    <Panel title="Skill matrix" icon={Radar} className="md:col-span-3" delay={0.2}>
                        <div className="grid grid-cols-2 gap-3">
                            {SKILL_GROUPS.map((g) => (
                                <div key={g.label}>
                                    <p className="text-xs font-semibold text-cyan-100 mb-1">{g.label}</p>
                                    <p className="text-[11px] text-neutral-400 leading-snug">{g.items.join(' · ')}</p>
                                </div>
                            ))}
                        </div>
                    </Panel>

                    <Panel title={`Achievements · ${unlocked}/${BADGES.length}`} icon={Trophy} className="md:col-span-3" delay={0.25}>
                        <div className="h-1.5 rounded-full bg-white/10 mb-3 overflow-hidden">
                            <motion.div initial={{ width: 0 }} animate={{ width: `${(unlocked / BADGES.length) * 100}%` }} transition={{ duration: 1, delay: 0.4 }} className="h-full bg-gradient-to-r from-cyan-300 to-amber-300" />
                        </div>
                        <div className="grid grid-cols-7 gap-1.5 mb-3">
                            {BADGES.map((b) => {
                                const Icon = BADGE_ICON[b.id];
                                const got = !!p.badges[b.id];
                                return (
                                    <div key={b.id} title={`${b.name} — ${got ? b.desc : 'Locked'}`} aria-label={`${b.name}: ${got ? 'unlocked' : 'locked'}`} className={`aspect-square rounded-lg flex items-center justify-center border ${got ? 'border-amber-300/60 bg-amber-300/15 text-amber-200 shadow-[0_0_14px_rgba(255,200,90,0.35)]' : 'border-white/10 text-white/20'}`}>
                                        <Icon className="w-4 h-4" />
                                    </div>
                                );
                            })}
                        </div>
                        <p className="text-xs text-neutral-400 flex items-center gap-2">
                            <Crown className="w-3.5 h-3.5 text-amber-300" /> Hidden crowns: {p.crowns.length}/{CROWN_IDS.length} · Best run: {p.best} crowns
                        </p>
                    </Panel>
                </div>

                <p className="mt-6 text-center font-mono text-[10px] text-neutral-600">Esc to close · progress is saved only in this browser</p>
            </div>
        </motion.div>
    );
};

export default CommandCenter;
