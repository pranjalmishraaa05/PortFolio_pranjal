import React, { useRef } from 'react'
import { motion, useScroll, useSpring } from 'framer-motion'
import { GraduationCap, Award, Film, Rocket, Mic, Eye, PenLine, Trophy } from 'lucide-react'
import { Counter, EASE, SplitText, Stagger, Tilt, itemUp } from './ui/motion-kit'

// Source: EDUCATION, ACADEMIC ACHIEVEMENT and ADDITIONAL INFORMATION in the current CV
const education = [
    { title: 'BBA in Entrepreneurship', place: 'Rishihood University', years: '2024 – 2028', current: true },
    { title: 'Higher Secondary Education', place: 'Tabish Public School', years: '2021 – 2023' },
    { title: 'Schooling', place: 'Stella Maris Convent School', years: '2009 – 2021' },
]

const achievements = [
    { icon: Eye, stat: { to: 3, suffix: 'M+' }, title: 'Monthly views', text: 'Instagram AI content IP I created and scaled for Vahan at The Zyra.' },
    { icon: PenLine, stat: { to: 9 }, title: 'Brands written for', text: 'KFC, Meesho, Pantene, CARS24, Vahan, Virohan, Wiom, Suncity and LoanMukt.' },
    { icon: Award, stat: null, title: 'Research Paper Presenter', text: 'Presented research findings in March 2025, showing communication, presentation and analytical skills.' },
    { icon: Film, stat: { to: 6000, suffix: '+' }, title: 'Short-film views', text: 'Two student-led short films I produced and acted in, published online.' },
    { icon: Rocket, stat: { to: 3 }, title: 'Ventures founded', text: 'Elite Vendz, Nexora and Lehzaaa — retail, web and fashion tech.' },
    { icon: Mic, stat: null, title: 'Featured on YouTube', text: 'Launch Your Startup and THE SCAM EP 01 & 02 (Finanza Club).' },
]

const interests = ['Marketing', 'Entrepreneurship', 'Digital Media', 'Community Building', 'Branding']

const Education = () => {
    const ref = useRef(null)
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.75', 'end 0.6'] })
    const line = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 })

    return (
        <section id="education" className="w-full bg-black text-white py-16 sm:py-24 px-4 sm:px-6 md:px-20 relative overflow-hidden">
            <div className="absolute top-1/3 -left-40 w-96 h-96 bg-neutral-800/20 rounded-full blur-[120px] pointer-events-none" />
            <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-14 lg:gap-20">

                {/* Education timeline */}
                <div>
                    <h2 className="text-3xl sm:text-4xl md:text-6xl font-bold uppercase tracking-tighter mb-4">
                        <SplitText text="Education" />
                    </h2>
                    <motion.p
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.3 }}
                        className="text-neutral-500 mb-12"
                    >
                        Where the curiosity got its structure.
                    </motion.p>

                    <div ref={ref} className="relative pl-12">
                        <div className="absolute left-4 top-2 bottom-2 w-px bg-neutral-800" />
                        <motion.div style={{ scaleY: line }} className="absolute left-4 top-2 bottom-2 w-px origin-top bg-gradient-to-b from-white to-neutral-600" />
                        <ol className="space-y-10">
                            {education.map((e, i) => (
                                <motion.li
                                    key={e.title}
                                    initial={{ opacity: 0, x: 40 }}
                                    whileInView={{ opacity: 1, x: 0 }}
                                    viewport={{ once: true, amount: 0.5 }}
                                    transition={{ duration: 0.8, delay: i * 0.1, ease: EASE }}
                                    className="relative group"
                                >
                                    <motion.span
                                        initial={{ scale: 0 }}
                                        whileInView={{ scale: 1 }}
                                        viewport={{ once: true }}
                                        transition={{ type: 'spring', stiffness: 300, damping: 15, delay: 0.2 + i * 0.1 }}
                                        className="absolute -left-[41px] top-1.5 w-[18px] h-[18px] rounded-full bg-black border-2 border-neutral-500 group-hover:border-white transition-colors"
                                    >
                                        {e.current && <span className="absolute inset-0.5 rounded-full bg-white animate-pulse" />}
                                    </motion.span>
                                    <span className="font-mono text-xs text-neutral-500">{e.years}</span>
                                    <h3 className="text-xl sm:text-2xl font-bold mt-1 flex items-center gap-2 group-hover:translate-x-1 transition-transform">
                                        {i === 0 && <GraduationCap className="w-5 h-5 text-neutral-400" />}
                                        {e.title}
                                    </h3>
                                    <p className="text-neutral-400">{e.place}</p>
                                </motion.li>
                            ))}
                        </ol>
                    </div>
                </div>

                {/* Achievements */}
                <div>
                    <h2 className="text-3xl sm:text-4xl md:text-6xl font-bold uppercase tracking-tighter mb-4">
                        <SplitText text="Milestones" wordClassName="text-neutral-500" />
                    </h2>
                    <motion.p
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.3 }}
                        className="text-neutral-500 mb-12"
                    >
                        <Trophy className="inline w-4 h-4 mr-2 text-amber-300 align-[-2px]" />A few proof-points beyond the classroom.
                    </motion.p>

                    <Stagger className="grid grid-cols-1 sm:grid-cols-2 gap-4" stagger={0.1}>
                        {achievements.map(({ icon: Icon, stat, title, text }) => (
                            <motion.div key={title} variants={itemUp} className="h-full">
                                <Tilt className="h-full" innerClassName="rounded-3xl" max={8}>
                                    <div className="group h-full rounded-3xl border border-neutral-800 bg-neutral-900/50 p-6 hover:border-neutral-600 transition-colors">
                                        <motion.div
                                            animate={{ y: [0, -6, 0], rotate: [0, -6, 6, 0] }}
                                            transition={{ duration: 4 + title.length % 3, repeat: Infinity, ease: 'easeInOut' }}
                                            className="w-11 h-11 mb-4 rounded-2xl flex items-center justify-center bg-gradient-to-br from-amber-300/20 to-transparent border border-amber-300/20 shadow-[0_10px_30px_-10px_rgba(255,200,90,0.5)]"
                                        >
                                            <Icon className="w-5 h-5 text-amber-200 group-hover:text-white transition-colors" />
                                        </motion.div>
                                        {stat && (
                                            <div className="text-3xl font-black mb-1">
                                                <Counter to={stat.to} suffix={stat.suffix} />
                                            </div>
                                        )}
                                        <h3 className="font-semibold text-white mb-2">{title}</h3>
                                        <p className="text-neutral-500 text-sm leading-relaxed">{text}</p>
                                    </div>
                                </Tilt>
                            </motion.div>
                        ))}
                    </Stagger>

                    <Stagger className="flex flex-wrap gap-2 mt-8 items-center" stagger={0.05}>
                        <motion.span variants={itemUp} className="text-neutral-500 text-xs uppercase tracking-widest mr-2">Interests</motion.span>
                        {interests.map((t) => (
                            <motion.span
                                key={t}
                                variants={itemUp}
                                whileHover={{ y: -3 }}
                                className="px-3 py-1 rounded-full border border-neutral-800 text-neutral-400 hover:text-white hover:border-neutral-500 text-xs transition-colors cursor-default"
                            >
                                {t}
                            </motion.span>
                        ))}
                    </Stagger>
                </div>
            </div>
        </section>
    )
}

export default Education
