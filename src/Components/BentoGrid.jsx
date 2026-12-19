import React, { useState } from 'react'
import { motion } from 'framer-motion'
import {
    Linkedin, Globe, PlayCircle, Clapperboard, Share2, Megaphone, TrendingUp, Users, Ticket, Handshake, Flag, Lightbulb,
    FileSpreadsheet, Terminal, Search, Code, BookOpen, Target, PenLine, Sparkles, Compass
} from 'lucide-react'
import { Magnetic, Stagger, Tilt, itemUp } from './ui/motion-kit'

// Source: SKILLS section of the current CV
const coreSkills = [
    { name: 'Social Media Support & Engagement', icon: Share2, tone: 'blue' },
    { name: 'Content Coordination & Campaigns', icon: Megaphone, tone: 'yellow' },
    { name: 'Digital Marketing Fundamentals', icon: TrendingUp, tone: 'green' },
    { name: 'Communication & Community Building', icon: Users, tone: 'purple' },
    { name: 'Brand Outreach & Event Promotion', icon: Ticket, tone: 'orange' },
    { name: 'Networking & Partnerships', icon: Handshake, tone: 'blue' },
    { name: 'Leadership & Team Coordination', icon: Flag, tone: 'neutral' },
    { name: 'Strategic Thinking & Problem Solving', icon: Lightbulb, tone: 'yellow' },
]

// Source: SKILLS section of the latest CV (Dec 2026)
const creativeSkills = [
    {
        group: 'Scriptwriting',
        icon: PenLine,
        items: ['Hook writing', 'Short-form scripts (Reels, Shorts)', 'YouTube video scripts', 'Ad & performance marketing scripts', 'Explaining complex ideas simply', "Writing in a brand's or creator's voice"],
    },
    {
        group: 'AI & Production',
        icon: Sparkles,
        items: ['AI image & video generation tools', 'AI ad creatives end to end', 'Short film concept & scripting', 'Shoots & video editing'],
    },
    {
        group: 'Creative Strategy',
        icon: Compass,
        items: ['Content IP building', 'Content planning', 'Hook & messaging tests in performance campaigns', 'Influencer & creator partnerships', 'Creative team coordination'],
    },
]

const techSkills = [
    { name: 'MS Excel', icon: FileSpreadsheet },
    { name: 'Basic Python', icon: Terminal },
    { name: 'SEO', icon: Search },
    { name: 'Basic Web Dev', icon: Code },
    { name: 'Research', icon: BookOpen },
    { name: 'Marketing Coordination', icon: Target },
]

const tones = {
    blue: 'bg-blue-900/20 border-blue-500/30 group-hover:border-blue-500 text-blue-400',
    yellow: 'bg-yellow-900/20 border-yellow-500/30 group-hover:border-yellow-500 text-yellow-400',
    green: 'bg-green-900/20 border-green-500/30 group-hover:border-green-500 text-green-500',
    purple: 'bg-purple-900/20 border-purple-500/30 group-hover:border-purple-500 text-purple-500',
    orange: 'bg-orange-900/20 border-orange-500/30 group-hover:border-orange-500 text-orange-500',
    neutral: 'bg-neutral-800 border-neutral-700 group-hover:border-white text-white',
}

const socials = [
    { href: 'http://nexorabuildweb.in/', label: 'Nexora website', icon: Globe },
    { href: 'https://www.linkedin.com/in/pranjal-mishra-346618323/', label: 'LinkedIn', icon: Linkedin },
    { href: 'https://youtu.be/56NOmu_z-4A?si=xOFDS3MiQHDBbwsz', label: 'THE SCAM EP 01 on YouTube', icon: PlayCircle },
    { href: 'https://youtu.be/UFdTJofPW5E?si=DBKoEaCFK40sWGTd', label: 'THE SCAM EP 02 on YouTube', icon: Clapperboard },
]

const card = 'bg-neutral-900/50 border border-neutral-800 rounded-3xl'

// Skill constellation: hubs = skill groups from the CV, stars = skills
const HUBS = [
    { id: 'script', label: 'Scriptwriting', x: 190, y: 200, items: ['Hooks', 'Reels & Shorts', 'YouTube scripts', 'Ad scripts', 'Brand voice'] },
    { id: 'ai', label: 'AI & Production', x: 500, y: 110, items: ['AI image & video', 'AI ad creatives', 'Short films', 'Shoots & editing'] },
    { id: 'strategy', label: 'Creative Strategy', x: 810, y: 200, items: ['Content IP', 'Content planning', 'Hook testing', 'Creator partnerships', 'Team coordination'] },
    { id: 'growth', label: 'Marketing & Growth', x: 500, y: 330, items: ['Social media', 'SEO', 'Digital marketing', 'Outreach', 'Research', 'MS Excel'] },
]
const HUB_LINKS = [['script', 'ai'], ['ai', 'strategy'], ['strategy', 'growth'], ['growth', 'script'], ['ai', 'growth']]

// Phone layout: clusters stacked on a glowing spine, skills as star-chips
const MobileConstellation = ({ active, setActive }) => (
    <div className="md:hidden relative mt-6 pl-9">
        <div className="absolute left-[11px] top-2 bottom-2 w-px bg-neutral-800" />
        <motion.div
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 1.6, ease: 'easeInOut' }}
            className="absolute left-[11px] top-2 bottom-2 w-px origin-top bg-gradient-to-b from-white via-neutral-500 to-neutral-700"
        />
        {HUBS.map((h, hi) => {
            const on = active === h.id
            const dim = active && !on
            return (
                <motion.button
                    type="button"
                    key={h.id}
                    onClick={() => setActive(on ? null : h.id)}
                    aria-pressed={on}
                    initial={{ opacity: 0, x: 24 }}
                    whileInView={{ opacity: dim ? 0.35 : 1, x: 0 }}
                    viewport={{ once: true, amount: 0.4 }}
                    transition={{ duration: 0.6, delay: hi * 0.08 }}
                    className="relative block w-full text-left mb-8 last:mb-0"
                >
                    <span className="absolute -left-[33px] top-1 w-4 h-4 rounded-full bg-white shadow-[0_0_18px_4px_rgba(255,255,255,0.45)]">
                        <span className={`absolute -inset-1.5 rounded-full border ${on ? 'border-amber-300' : 'border-white/40'} animate-ping`} />
                    </span>
                    <span className={`block font-bold text-base mb-3 ${on ? 'text-amber-200' : 'text-white'}`}>{h.label}</span>
                    <span className="flex flex-wrap gap-2">
                        {h.items.map((it, i) => (
                            <motion.span
                                key={it}
                                initial={{ opacity: 0, scale: 0.6 }}
                                whileInView={{ opacity: 1, scale: 1 }}
                                viewport={{ once: true }}
                                transition={{ type: 'spring', stiffness: 300, damping: 18, delay: 0.2 + i * 0.05 }}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs transition-colors ${on ? 'border-amber-300/50 text-white bg-amber-300/10' : 'border-neutral-700 text-neutral-400 bg-black/40'}`}
                            >
                                <span className={`w-1.5 h-1.5 rounded-full ${on ? 'bg-amber-300' : 'bg-neutral-400'}`} />
                                {it}
                            </motion.span>
                        ))}
                    </span>
                </motion.button>
            )
        })}
    </div>
)

const SkillConstellation = () => {
    const [active, setActive] = useState(null)
    const hub = (id) => HUBS.find((h) => h.id === id)
    return (
        <motion.div variants={itemUp} className={`${card} md:col-span-3 p-6 sm:p-8 relative overflow-hidden`}>
            <div className="flex items-baseline justify-between mb-2">
                <h3 className="text-lg font-semibold">Skill constellation</h3>
                <span className="text-neutral-500 text-xs uppercase tracking-widest"><span className="md:hidden">Tap</span><span className="hidden md:inline">Hover</span> a cluster</span>
            </div>
            <MobileConstellation active={active} setActive={setActive} />
            <svg viewBox="0 0 1000 420" className="hidden md:block w-full h-auto" role="img" aria-label="Skill constellation of Pranjal's skill groups">
                <defs>
                    <radialGradient id="hubGlow">
                        <stop offset="0%" stopColor="#fff" stopOpacity="0.35" />
                        <stop offset="100%" stopColor="#fff" stopOpacity="0" />
                    </radialGradient>
                </defs>
                {HUB_LINKS.map(([a, b], i) => (
                    <motion.line
                        key={a + b}
                        x1={hub(a).x} y1={hub(a).y} x2={hub(b).x} y2={hub(b).y}
                        stroke="#525252" strokeWidth="1" strokeDasharray="4 6"
                        initial={{ pathLength: 0, opacity: 0 }}
                        whileInView={{ pathLength: 1, opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 1.2, delay: 0.2 + i * 0.1 }}
                    />
                ))}
                {HUBS.map((h, hi) => {
                    const dim = active && active !== h.id
                    return (
                        <motion.g
                            key={h.id}
                            onMouseEnter={() => setActive(h.id)}
                            onMouseLeave={() => setActive(null)}
                            animate={{ y: [0, -6, 0], opacity: dim ? 0.25 : 1 }}
                            transition={{ y: { duration: 5 + hi, repeat: Infinity, ease: 'easeInOut' }, opacity: { duration: 0.3 } }}
                            className="cursor-default"
                        >
                            {h.items.map((it, i) => {
                                const a = (i / h.items.length) * Math.PI * 2 + hi
                                const r = 92 + (i % 2) * 18
                                const x = h.x + Math.cos(a) * r * 1.08
                                const y = h.y + Math.sin(a) * r * 0.62
                                return (
                                    <g key={it}>
                                        <motion.line
                                            x1={h.x} y1={h.y} x2={x} y2={y}
                                            stroke={active === h.id ? '#fff' : '#404040'} strokeWidth="1"
                                            initial={{ pathLength: 0 }} whileInView={{ pathLength: 1 }} viewport={{ once: true }}
                                            transition={{ duration: 0.8, delay: 0.6 + i * 0.06 }}
                                        />
                                        <motion.circle
                                            cx={x} cy={y} r="4" fill={active === h.id ? '#ffd54a' : '#a3a3a3'}
                                            initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }}
                                            transition={{ type: 'spring', delay: 0.8 + i * 0.06 }}
                                        />
                                        <text x={x} y={y + (y > h.y ? 20 : -12)} textAnchor="middle" fontSize="13" fill={active === h.id ? '#fff' : '#737373'}>{it}</text>
                                    </g>
                                )
                            })}
                            <circle cx={h.x} cy={h.y} r="46" fill="url(#hubGlow)" />
                            <circle cx={h.x} cy={h.y} r="9" fill="#fff" />
                            <circle cx={h.x} cy={h.y} r="15" fill="none" stroke="#fff" strokeOpacity="0.4">
                                <animate attributeName="r" values="12;22;12" dur="3s" repeatCount="indefinite" />
                                <animate attributeName="stroke-opacity" values="0.5;0;0.5" dur="3s" repeatCount="indefinite" />
                            </circle>
                            <text x={h.x} y={h.y - 24} textAnchor="middle" fontSize="15" fontWeight="700" fill="#fff">{h.label}</text>
                        </motion.g>
                    )
                })}
            </svg>
        </motion.div>
    )
}

export const ConstellationSection = () => (
    <section id="constellation" className="w-full bg-black text-white pt-16 px-4 sm:px-6 md:px-20">
        <Stagger className="max-w-7xl mx-auto">
            <SkillConstellation />
        </Stagger>
    </section>
)

const BentoGrid = () => {
    return (
        <section id="skills" className="w-full bg-black text-white py-16 sm:py-20 px-4 sm:px-6 md:px-20">
            <Stagger className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6" stagger={0.12}>

                <motion.div variants={itemUp} className="md:col-span-1 md:row-span-2 h-[420px] sm:h-[500px] md:h-auto">
                    <Tilt className="h-full" innerClassName="rounded-3xl" max={6}>
                        <div className="relative group overflow-hidden rounded-3xl border border-neutral-800 bg-neutral-900/50 h-full">
                            <img
                                src="/projects/second.png"
                                alt="Pranjal Mishra"
                                loading="lazy"
                                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
                            <div className="absolute bottom-6 left-6 right-6">
                                <p className="text-[10px] uppercase tracking-[0.3em] text-neutral-400 mb-1">What I bring</p>
                                <p className="text-lg font-semibold leading-snug">Scripts people watch — written for how they'll be made, with a founder's ownership.</p>
                            </div>
                        </div>
                    </Tilt>
                </motion.div>

                <div className="md:col-span-2 flex flex-col gap-6">

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">

                        <div className="flex flex-col gap-6">

                            <motion.div variants={itemUp} className={`${card} p-5 sm:p-6 flex flex-col justify-center gap-2`}>
                                <span className="text-neutral-500 text-sm">Currently focused on</span>
                                <h3 className="text-xl font-semibold">Scriptwriting, AI Content & Creative Strategy</h3>
                            </motion.div>

                            <motion.div variants={itemUp} className="grid grid-cols-4 gap-3 sm:gap-4">
                                {socials.map(({ href, label, icon: Icon }) => (
                                    <Magnetic key={href} className="w-full" strength={0.3}>
                                        <a
                                            href={href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={label}
                                            title={label}
                                            className="group aspect-square w-full bg-neutral-900/50 border border-neutral-800 rounded-2xl flex items-center justify-center hover:bg-white hover:text-black transition-colors duration-300"
                                        >
                                            <Icon className="w-6 h-6 group-hover:scale-110 transition-transform" />
                                        </a>
                                    </Magnetic>
                                ))}
                            </motion.div>

                            <motion.div variants={itemUp} className="relative group overflow-hidden rounded-3xl border border-neutral-800 bg-neutral-900/50 h-[160px] sm:h-[180px]">
                                <img
                                    src="/projects/thrid.png"
                                    alt="Pranjal Mishra Life"
                                    loading="lazy"
                                    className="absolute inset-0 w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500 scale-110 group-hover:scale-100"
                                />
                                <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-500" />
                                <div className="absolute bottom-4 left-4">
                                    <span className="text-white/70 text-[10px] uppercase tracking-widest font-bold">Based in India · English & Hindi</span>
                                </div>
                            </motion.div>
                        </div>

                        <motion.div variants={itemUp} className={`${card} p-6 sm:p-8 flex flex-col justify-center items-center text-center gap-6 relative overflow-hidden group`}>
                            <motion.div
                                className="absolute top-4 right-4 text-yellow-500"
                                animate={{ rotate: [0, 15, -10, 0], scale: [1, 1.15, 1] }}
                                transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
                            >
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" /></svg>
                            </motion.div>
                            <div className="absolute -bottom-24 -left-24 w-56 h-56 rounded-full bg-neutral-700/20 blur-3xl group-hover:bg-neutral-500/30 transition-colors duration-700" />

                            <h3 className="text-2xl sm:text-3xl font-bold uppercase leading-tight relative">
                                Want to work <br /> together?
                            </h3>
                            <p className="text-neutral-400 text-sm relative">My CV is one click away</p>

                            <Magnetic className="w-full relative">
                                <a
                                    href="/resume.pdf"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full bg-neutral-800 hover:bg-white hover:text-black text-white font-bold py-3 px-6 rounded-xl flex items-center justify-center gap-2 transition-colors"
                                >
                                    View Resume
                                    <span className="text-lg">📄</span>
                                </a>
                            </Magnetic>
                        </motion.div>

                    </div>

                    <motion.div variants={itemUp} className={`${card} p-6 sm:p-8`}>
                        <div className="mb-6 flex items-baseline justify-between gap-4">
                            <h3 className="text-lg font-semibold">Skills & strengths</h3>
                            <span className="text-neutral-500 text-xs uppercase tracking-widest">From my CV</span>
                        </div>

                        <Stagger className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6" stagger={0.06}>
                            {coreSkills.map(({ name, icon: Icon, tone }) => (
                                <motion.div
                                    key={name}
                                    variants={itemUp}
                                    whileHover={{ y: -6 }}
                                    className="flex flex-col items-center text-center gap-2 group cursor-default"
                                >
                                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center border transition-all duration-300 group-hover:shadow-[0_0_24px_-4px_currentColor] ${tones[tone]}`}>
                                        <Icon className="w-6 h-6 group-hover:scale-110 group-hover:-rotate-12 transition-transform duration-300" />
                                    </div>
                                    <span className="text-xs text-neutral-500 group-hover:text-neutral-200 transition-colors leading-snug">{name}</span>
                                </motion.div>
                            ))}
                        </Stagger>

                        <Stagger className="mt-8 pt-6 border-t border-neutral-800 grid grid-cols-1 sm:grid-cols-3 gap-4" stagger={0.12}>
                            {creativeSkills.map(({ group, icon: Icon, items }) => (
                                <motion.div
                                    key={group}
                                    variants={itemUp}
                                    whileHover={{ y: -4 }}
                                    className="group rounded-2xl border border-neutral-800 bg-black/40 p-4 hover:border-neutral-600 transition-colors"
                                >
                                    <div className="flex items-center gap-2 mb-3">
                                        <Icon className="w-4 h-4 text-neutral-400 group-hover:text-white group-hover:rotate-12 transition-all duration-300" />
                                        <h4 className="text-sm font-semibold">{group}</h4>
                                    </div>
                                    <ul className="space-y-1.5">
                                        {items.map((it) => (
                                            <li key={it} className="text-xs text-neutral-500 group-hover:text-neutral-300 transition-colors leading-snug flex gap-2">
                                                <span className="mt-1.5 w-1 h-1 rounded-full bg-neutral-600 shrink-0" />
                                                {it}
                                            </li>
                                        ))}
                                    </ul>
                                </motion.div>
                            ))}
                        </Stagger>

                        <div className="mt-8 pt-6 border-t border-neutral-800">
                            <span className="text-neutral-500 text-sm block mb-4">Technical toolkit</span>
                            <Stagger className="flex flex-wrap gap-2" stagger={0.05}>
                                {techSkills.map(({ name, icon: Icon }) => (
                                    <motion.span
                                        key={name}
                                        variants={itemUp}
                                        whileHover={{ scale: 1.08 }}
                                        className="inline-flex items-center gap-2 px-3 py-1.5 bg-neutral-800/60 border border-neutral-700 hover:border-white text-neutral-300 hover:text-white rounded-full text-xs transition-colors cursor-default"
                                    >
                                        <Icon className="w-3.5 h-3.5" /> {name}
                                    </motion.span>
                                ))}
                            </Stagger>
                        </div>
                    </motion.div>

                </div>

            </Stagger>
        </section>
    )
}

export default BentoGrid
