import React, { Suspense, lazy, useCallback, useRef, useState } from 'react'
import { motion, useScroll, useSpring } from 'framer-motion'
import { Store, Globe, Shirt, Camera, TrendingUp, Users, Film, Award, ArrowUpRight, PenLine, Clapperboard, Sparkles } from 'lucide-react'
import { BackgroundBeamsWithCollision } from './ui/background-beams-with-collision'
import { EASE, SplitText } from './ui/motion-kit'

const CareerJourney = lazy(() => import('./CareerJourney'))

// Heavy 3D only where it will run smoothly; everyone else gets the animated list
const canRun3D = () => {
    if (typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
    try {
        const c = document.createElement('canvas')
        if (!(c.getContext('webgl2') || c.getContext('webgl'))) return false
    } catch {
        return false
    }
    const mem = navigator.deviceMemory
    const cores = navigator.hardwareConcurrency || 4
    return !(mem && mem < 3) && cores >= 4
}

// Source: latest CV (Dec 2026) + earlier CV (public/resume.pdf) — newest first
export const clients = ['KFC', 'Meesho', 'Pantene', 'CARS24', 'Vahan', 'Virohan', 'Wiom', 'Suncity', 'LoanMukt']

const experience = [
    {
        role: 'Freelance Scriptwriter',
        org: 'Brand campaigns · YouTube · Performance ads',
        date: 'Freelance',
        icon: PenLine,
        text: 'Writing scripts for brands and creators across short-form, long-form and paid formats.',
        points: [
            'Wrote brand campaign scripts for Meesho, KFC, Pantene, Virohan and Wiom.',
            'Wrote scripts for YouTube videos.',
            'Wrote performance marketing ad scripts, each built around a scroll-stopping hook, one clear message and a call to action.',
        ],
        clients: ['Meesho', 'KFC', 'Pantene', 'Virohan', 'Wiom'],
        tags: ['Hook Writing', 'Brand Scripts', 'YouTube Scripts', 'Ad Scripts'],
    },
    {
        role: 'Project Manager',
        org: 'Unfiltrr · AI Content Creative Studio',
        date: 'Jul 2026 – Sep 2026',
        icon: Clapperboard,
        text: 'Ran the studio day to day while producing AI-generated ad creatives end to end, from scriptwriting to final output.',
        points: [
            'Owned performance marketing creatives from brief to final delivery for Virohan, Wiom, Suncity and LoanMukt.',
            'Ran day-to-day studio operations, assigning work and coordinating deliverables across the creative team.',
            'Built the internal task-tracking tool every employee used to manage tasks and deadlines.',
            'Planned social media content, ran influencer campaigns, and coordinated shoots and clipping.',
        ],
        clients: ['Virohan', 'Wiom', 'Suncity', 'LoanMukt'],
        tags: ['AI Ad Creatives', 'Team Leadership', 'Performance Marketing', 'Influencer Campaigns'],
    },
    {
        role: 'Growth & Marketing',
        org: 'The Zyra · AI Content Studio',
        date: 'Apr 2026 – Jun 2026',
        icon: Sparkles,
        text: 'Created and scaled an Instagram AI content IP for Vahan to 3M+ monthly views.',
        points: [
            'Produced AI creatives and short films for brand campaigns, owning concept, scripting and execution.',
            'Delivered AI-led content for KFC, Meesho and CARS24.',
            'Tested ad creatives and messaging in performance campaigns to improve results.',
            "Ran the studio's LinkedIn marketing and led SEO for thezyra.in.",
        ],
        clients: ['Vahan', 'KFC', 'Meesho', 'CARS24'],
        tags: ['Content IP', '3M+ Monthly Views', 'AI Short Films', 'SEO', 'LinkedIn Marketing'],
    },
    {
        role: 'Co-Founder',
        org: 'Elite Vendz · Automated Retail',
        date: 'Jan 2026 – Present',
        icon: Store,
        text: 'Co-leading the development of automated vending machine solutions for beverage retail in high-footfall locations.',
        points: [
            'Contributing to business strategy.',
            'Contributing to partnership development.',
            'Supporting operational planning to expand automated retail opportunities.',
        ],
        tags: ['Business Strategy', 'Partnerships', 'Operations'],
        current: true,
    },
    {
        role: 'Founder',
        org: 'Nexora Web Development Agency',
        date: 'Dec 2025 – Present',
        icon: Globe,
        text: 'Running a web development agency delivering websites and digital solutions for startups and small businesses.',
        points: [
            'Managing client communication.',
            'Coordinating project execution.',
            'Helping brands develop a strong digital presence and improve online visibility through customised web solutions.',
        ],
        tags: ['Client Communication', 'Project Coordination', 'Digital Presence'],
        link: { href: 'http://nexorabuildweb.in/', label: 'nexorabuildweb.in' },
        current: true,
    },
    {
        role: 'Sales Intern',
        org: 'JMES, Nagpur',
        date: 'Apr 2025 – May 2025',
        icon: TrendingUp,
        text: 'Gained practical exposure to business development and startup operations.',
        points: [
            'Supported fundraising outreach and investor engagement initiatives.',
            'Carried out market research activities.',
            'Assisted in strategy development and client communication.',
        ],
        tags: ['Fundraising Outreach', 'Investor Engagement', 'Market Research'],
    },
    {
        role: 'Research Paper Presenter',
        org: 'Academic Achievement',
        date: 'Mar 2025',
        icon: Award,
        text: 'Presented research findings.',
        points: [
            'Demonstrated strong communication and presentation skills.',
            'Demonstrated analytical skills.',
        ],
        tags: ['Research', 'Presentation', 'Analytical Thinking'],
    },
    {
        role: 'Founder & CEO',
        org: 'Lehzaaa · Fashion Tech Startup',
        date: 'Feb 2025 – Sep 2025',
        icon: Shirt,
        text: 'Led the development of a fashion technology platform connecting emerging designers with budget-conscious consumers while promoting sustainable fashion.',
        points: [
            'Oversaw branding and outreach strategies.',
            'Oversaw creator partnerships.',
            'Oversaw business operations to build an accessible marketplace for affordable designer wear.',
        ],
        tags: ['Branding', 'Creator Partnerships', 'Sustainable Fashion'],
    },
    {
        role: 'Marketing & Media Shoot Contributor',
        org: 'College Branding Initiatives',
        date: 'Feb 2025 – Sep 2025',
        icon: Camera,
        text: 'Supported college marketing campaigns, institutional branding and social media outreach.',
        points: [
            'Participated in promotional shoots for college marketing campaigns.',
            'Supported digital content production used for institutional branding and social media outreach.',
            'Contributed to podcast shoots and collaborated with invited influencers to create marketing content that improved student engagement and brand visibility.',
        ],
        tags: ['Content Production', 'Social Media', 'Influencer Collabs', 'Podcasts'],
    },
    {
        role: 'Networking Specialist',
        org: 'Finance Club',
        date: 'Feb 2025 – Oct 2025',
        icon: Users,
        text: 'Managed digital communications and outreach for the club.',
        points: [
            'Managed digital communications.',
            'Coordinated outreach initiatives to increase event participation.',
            'Ensured effective networking opportunities for students and industry guests.',
        ],
        tags: ['Digital Communication', 'Event Promotion', 'Networking'],
    },
    {
        role: 'Short Film Production & Acting',
        org: 'Student-led Productions',
        date: 'Feb 2025 – Oct 2025',
        icon: Film,
        text: 'Produced and acted in two short films as part of student-led productions.',
        points: [
            'Gained hands-on experience in storytelling and video production.',
            'Films published online garnered 6,000+ total views.',
        ],
        tags: ['Storytelling', 'Video Production', 'Acting', '6,000+ Views'],
    },
]

const ExperienceItem = ({ item, index }) => {
    const Icon = item.icon
    return (
        <motion.li
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.3 }}
            className="relative pl-14 sm:pl-20"
        >
            {/* node */}
            <motion.div
                variants={{ hidden: { scale: 0, rotate: -90 }, show: { scale: 1, rotate: 0, transition: { type: 'spring', stiffness: 260, damping: 18 } } }}
                className="absolute left-0 sm:left-2 top-2 w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-neutral-900 border border-neutral-700 flex items-center justify-center z-10"
            >
                {item.current && <span className="absolute inset-0 rounded-full border border-emerald-400/60 animate-ping" />}
                <Icon className="w-4 h-4 sm:w-5 sm:h-5 text-neutral-300" />
            </motion.div>

            <motion.div
                variants={{
                    hidden: { opacity: 0, x: -60, rotateY: -28, rotateX: 8, transformPerspective: 1000, filter: 'blur(10px)' },
                    show: { opacity: 1, x: 0, rotateY: 0, rotateX: 0, transformPerspective: 1000, filter: 'blur(0px)', transition: { duration: 1, delay: 0.1, ease: EASE } },
                }}
                whileHover={{ y: -4 }}
                className="group bg-neutral-900/50 border border-neutral-800 rounded-3xl rounded-tl-none p-5 sm:p-8 flex flex-col gap-4 hover:bg-neutral-900 hover:border-neutral-600 transition-colors duration-300"
            >
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                    <div>
                        <h3 className="font-bold text-white text-lg sm:text-2xl">{item.role}</h3>
                        <p className="text-neutral-400 text-sm sm:text-base">{item.org}</p>
                    </div>
                    <span className={`shrink-0 self-start px-3 py-1 rounded-full border text-xs font-mono ${item.current ? 'border-emerald-500/30 text-emerald-300 bg-emerald-500/5' : 'border-neutral-700 text-neutral-400'}`}>
                        {item.date}
                    </span>
                </div>
                <p className="text-sm sm:text-base md:text-lg text-neutral-300 leading-relaxed">{item.text}</p>
                <ul className="space-y-2">
                    {item.points.map((pt, i) => (
                        <motion.li
                            key={pt}
                            variants={{ hidden: { opacity: 0, x: -16 }, show: { opacity: 1, x: 0, transition: { delay: 0.3 + i * 0.1, duration: 0.6, ease: EASE } } }}
                            className="flex gap-3 text-sm sm:text-base text-neutral-400 leading-relaxed"
                        >
                            <span className="mt-2.5 h-px w-3 shrink-0 bg-neutral-500 group-hover:w-5 group-hover:bg-white transition-all duration-300" />
                            {pt}
                        </motion.li>
                    ))}
                </ul>
                {item.clients && (
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[10px] uppercase tracking-[0.25em] text-neutral-500 mr-1">Brands</span>
                        {item.clients.map((c, i) => (
                            <motion.span
                                key={c}
                                variants={{ hidden: { opacity: 0, scale: 0.6 }, show: { opacity: 1, scale: 1, transition: { delay: 0.5 + i * 0.06, type: 'spring', stiffness: 300, damping: 18 } } }}
                                whileHover={{ y: -3 }}
                                className="px-3 py-1 rounded-full bg-white text-black text-xs font-semibold"
                            >
                                {c}
                            </motion.span>
                        ))}
                    </div>
                )}
                {item.link && (
                    <a href={item.link.href} target="_blank" rel="noopener noreferrer" className="self-start inline-flex items-center gap-1 text-sm text-neutral-300 hover:text-white underline-offset-4 hover:underline">
                        {item.link.label} <ArrowUpRight className="w-4 h-4" />
                    </a>
                )}
                <div className="flex flex-wrap gap-2 border-t border-neutral-800 pt-4">
                    {item.tags.map((t, i) => (
                        <motion.span
                            key={t}
                            variants={{ hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0, transition: { delay: 0.6 + i * 0.08 } } }}
                            className="px-3 py-1 bg-neutral-800 text-neutral-300 text-xs rounded-full border border-neutral-700 group-hover:border-neutral-500 transition-colors"
                        >
                            {t}
                        </motion.span>
                    ))}
                </div>
            </motion.div>
            <span className="sr-only">Role {index + 1} of {experience.length}</span>
        </motion.li>
    )
}

const ClientMarquee = () => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: EASE }}
        className="flex flex-col gap-4"
    >
        <p className="text-center text-xs uppercase tracking-[0.3em] text-neutral-500">Scripts & creatives for 9 brands</p>
        <div className="group relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
            <div className="flex w-max gap-4 animate-[marquee_28s_linear_infinite] group-hover:[animation-play-state:paused]">
                {[...clients, ...clients].map((c, i) => (
                    <span
                        key={i}
                        aria-hidden={i >= clients.length}
                        className="shrink-0 px-6 py-3 rounded-2xl border border-neutral-800 bg-neutral-900/60 text-lg sm:text-2xl font-black tracking-tight text-neutral-400 hover:text-white hover:border-neutral-500 transition-colors"
                    >
                        {c}
                    </span>
                ))}
            </div>
        </div>
    </motion.div>
)

const Testimonials = () => {
    const [capable] = useState(canRun3D)
    const [view, setView] = useState(() => (canRun3D() && localStorage.getItem('journey-view') !== 'list' ? '3d' : 'list'))
    const choose = useCallback((v) => {
        localStorage.setItem('journey-view', v)
        setView(v)
    }, [])
    const toList = useCallback(() => choose('list'), [choose])
    const listRef = useRef(null)
    const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 0.7', 'end 0.6'] })
    const lineScale = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 })

    return (
        <section id="experience" className="w-full bg-black text-white relative mt-12 sm:mt-20 mb-16 sm:mb-20 overflow-clip">
            <BackgroundBeamsWithCollision className="w-full !h-auto min-h-screen flex-col justify-start py-16 sm:py-20 px-4 sm:px-6 md:px-20 bg-black !overflow-visible">
                <div className="max-w-5xl w-full mx-auto flex flex-col gap-12 relative z-20 pb-20">

                    <div className="text-center space-y-4">
                        <h2 className="text-3xl sm:text-4xl md:text-6xl font-bold uppercase tracking-tighter">
                            <SplitText text="Experience Highlights" />
                        </h2>
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6, delay: 0.3, ease: EASE }}
                            className="flex items-center justify-center gap-4 text-neutral-400"
                        >
                            <span className="hidden md:block text-2xl">~</span>
                            <p className="text-base sm:text-lg md:text-xl font-light italic">Scripts, AI content studios, founder roles and the work in between</p>
                            <span className="hidden md:block text-2xl">~</span>
                        </motion.div>
                    </div>

                    <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, margin: "-100px" }}
                        transition={{ duration: 0.6, ease: EASE }}
                        className="self-end flex items-end gap-3 sm:gap-4 w-full sm:max-w-2xl justify-end"
                    >
                        <div className="bg-neutral-900 border border-neutral-800 rounded-3xl rounded-br-none p-4 sm:p-6 text-base sm:text-xl text-neutral-200 shadow-lg shadow-neutral-900/10">
                            <p>Here's how my journey has unfolded so far — 11 roles across scriptwriting, AI content, founding, marketing and sales — newest first.</p>
                        </div>
                        <div className="w-12 h-12 rounded-full bg-neutral-600 overflow-hidden border-2 border-black shrink-0">
                            <img src="/projects/mainpic.png" alt="Pranjal" className="w-full h-full object-cover" />
                        </div>
                    </motion.div>

                    <ClientMarquee />

                    {view === '3d' && (
                        <div style={{ width: '100vw', marginLeft: 'calc(50% - 50vw)' }}>
                            <Suspense fallback={<div className="h-screen" />}>
                                <CareerJourney items={experience} onListView={toList} />
                            </Suspense>
                        </div>
                    )}
                    {view === 'list' && capable && (
                        <button onClick={() => choose('3d')} className="self-center -mb-4 px-4 py-2 rounded-full border border-white/15 text-xs uppercase tracking-[0.25em] text-neutral-300 hover:text-white hover:border-white/50 transition-colors">
                            ▶ Play the 3D career journey
                        </button>
                    )}

                    <div ref={listRef} className={`relative ${view === '3d' ? 'hidden' : ''}`}>
                        {/* track + scroll-drawn line */}
                        <div className="absolute left-5 sm:left-8 top-0 bottom-0 w-px bg-neutral-800" />
                        <motion.div
                            style={{ scaleY: lineScale }}
                            className="absolute left-5 sm:left-8 top-0 bottom-0 w-px origin-top bg-gradient-to-b from-white via-neutral-400 to-neutral-700 shadow-[0_0_12px_rgba(255,255,255,0.6)]"
                        />
                        <ol className="flex flex-col gap-10 sm:gap-14">
                            {experience.map((item, index) => (
                                <ExperienceItem key={item.org + item.role} item={item} index={index} />
                            ))}
                        </ol>
                    </div>
                </div>
            </BackgroundBeamsWithCollision>
        </section>
    )
}

export default Testimonials
