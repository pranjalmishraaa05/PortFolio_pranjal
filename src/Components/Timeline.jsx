import React, { useRef } from 'react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { Calendar, Globe, Rocket, ExternalLink, PlayCircle } from 'lucide-react';
import { EASE, Magnetic, SplitText, Tilt } from './ui/motion-kit';

const timelineData = [
    {
        year: '2026',
        projects: [
            {
                title: 'Tomato Pay Economy',
                company: 'Agricultural Finance Platform',
                description: 'Agricultural finance re-imagined. A brand landing page for tomato traders with a strong visual identity and a clear value proposition around flexible payments — Tomato Pay and EMI plans for the modern tomato economy.',
                highlights: [
                    'Communicated the core offering: Tomato Pay + EMI options for the modern tomato trade.',
                    'Designed a clear conversion path with focused navigation and direct calls to action.',
                ],
                tech: ['Wix', 'Branding', 'Landing Page', 'Agritech Finance'],
                image: '/projects/tomato.png',
                icon: <Globe className="w-6 h-6" />,
                color: 'bg-neutral-500',
                linkLabel: 'Visit Site',
                link: 'https://pranjalmishra2024.wixsite.com/my-site#Contact%20Us'
            },
            {
                title: 'Launch Your Startup (YouTube Feature)',
                company: 'Video Feature',
                description: 'Featured in a long-form startup discussion on how teenagers and college students can launch real ventures, including practical startup journeys from Rishihood University.',
                highlights: [
                    'Shares practical startup insights and student entrepreneurship journeys.',
                    'Builds founder positioning through long-form, narrative-driven content.',
                ],
                tech: ['YouTube', 'Founder Interview', 'Startup Storytelling', 'Long-form Content'],
                image: '/projects/yt1.png',
                icon: <PlayCircle className="w-6 h-6" />,
                color: 'bg-neutral-600',
                linkLabel: 'Watch on YouTube',
                link: 'https://www.youtube.com/watch?v=Edy-H6PBTt8'
            },
            {
                title: 'THE SCAM | EP 01 (Finanza Club)',
                company: 'Finance Series Feature',
                description: 'Featured in Episode 01 of THE SCAM, the Finanza Club finance series introduction focused on financial awareness and engaging educational storytelling.',
                highlights: [
                    'Finance and community-oriented educational storytelling.',
                    'Platform-native long-form video built for audience reach.',
                ],
                tech: ['YouTube', 'Finanza Club', 'Finance Series', 'Educational Content'],
                image: '/projects/yt2.png',
                icon: <PlayCircle className="w-6 h-6" />,
                color: 'bg-neutral-500',
                linkLabel: 'Watch on YouTube',
                link: 'https://youtu.be/56NOmu_z-4A?si=e8rmZRl2HVW0Uy1B'
            },
            {
                title: 'THE SCAM | EP 02 (Finanza Club)',
                company: 'Finance Series Feature',
                description: 'Featured in Episode 02 of THE SCAM, continuing the Finanza Club finance series with a deeper narrative on financial thinking and practical awareness.',
                highlights: [
                    'Continues the series from Episode 01 into a broader finance narrative.',
                    'Recurring visibility through series-based publishing.',
                ],
                tech: ['YouTube', 'Finanza Club', 'Finance Series', 'Educational Content'],
                image: '/projects/yt3.png',
                icon: <PlayCircle className="w-6 h-6" />,
                color: 'bg-neutral-600',
                linkLabel: 'Watch on YouTube',
                link: 'https://youtu.be/UFdTJofPW5E?si=JpeR9fvGzdB-4MqZ'
            }
        ]
    }
];

const TimelineProject = ({ project, isEven }) => {
    const ref = useRef(null);
    const reduce = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
    const imgY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [40, -40]);

    return (
        <div ref={ref} className={`flex flex-col ${isEven ? 'md:flex-row' : 'md:flex-row-reverse'} items-center gap-6 sm:gap-8 md:gap-16 mb-16 sm:mb-20 md:mb-32 last:mb-0`}>
            {/* Content Card */}
            <motion.div
                initial={{ opacity: 0, x: isEven ? -60 : 60, filter: 'blur(10px)' }}
                whileInView={{ opacity: 1, x: 0, filter: 'blur(0px)' }}
                transition={{ duration: 0.9, ease: EASE }}
                viewport={{ once: true, amount: 0.3 }}
                className="flex-1 w-full"
            >
                <motion.div
                    whileHover={{ y: -6 }}
                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                    className="bg-neutral-900/50 border border-neutral-800 rounded-3xl p-5 sm:p-6 md:p-8 hover:border-neutral-500/50 hover:shadow-[0_20px_60px_-20px_rgba(255,255,255,0.12)] transition-[border-color,box-shadow] duration-500 group"
                >
                    <div className="flex items-center gap-4 mb-6">
                        <div className={`p-3 rounded-2xl ${project.color} text-white shadow-lg shadow-neutral-800/40 group-hover:scale-110 group-hover:-rotate-6 transition-transform duration-300`}>
                            {project.icon}
                        </div>
                        <div>
                            <h3 className="text-xl sm:text-2xl font-bold text-white group-hover:text-neutral-300 transition-colors">{project.title}</h3>
                            <p className="text-neutral-500 text-sm">{project.company}</p>
                        </div>
                    </div>

                    <p className="text-neutral-400 text-sm sm:text-base mb-4 leading-relaxed">
                        {project.description}
                    </p>

                    <ul className="text-neutral-500 text-sm space-y-1.5 mb-6">
                        {project.highlights.map((h) => (
                            <li key={h} className="flex gap-2">
                                <span className="mt-2 w-1 h-1 rounded-full bg-neutral-500 shrink-0" />
                                {h}
                            </li>
                        ))}
                    </ul>

                    <motion.div
                        initial="hidden"
                        whileInView="show"
                        viewport={{ once: true }}
                        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: 0.3 } } }}
                        className="flex flex-wrap gap-2 mb-8"
                    >
                        {project.tech.map((t) => (
                            <motion.span
                                key={t}
                                variants={{ hidden: { opacity: 0, y: 10, scale: 0.9 }, show: { opacity: 1, y: 0, scale: 1 } }}
                                className="px-3 py-1 bg-neutral-800 text-neutral-300 text-xs rounded-full border border-neutral-700"
                            >
                                {t}
                            </motion.span>
                        ))}
                    </motion.div>

                    <Magnetic strength={0.25}>
                        <a
                            href={project.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 px-5 py-2.5 bg-neutral-800 hover:bg-white hover:text-black text-white rounded-xl transition-colors text-xs sm:text-sm font-medium"
                        >
                            <ExternalLink className="w-4 h-4" /> {project.linkLabel}
                        </a>
                    </Magnetic>
                </motion.div>
            </motion.div>

            {/* Image Display */}
            <motion.div
                initial={{ opacity: 0, clipPath: 'inset(20% 20% 20% 20% round 24px)' }}
                whileInView={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 24px)' }}
                transition={{ duration: 1.1, ease: EASE }}
                viewport={{ once: true, amount: 0.3 }}
                style={{ y: imgY }}
                className="flex-1 w-full"
            >
                <Tilt max={8} innerClassName="rounded-3xl">
                    <a
                        href={project.link}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${project.title} — ${project.linkLabel}`}
                        className="relative group block overflow-hidden rounded-3xl border border-neutral-800 aspect-video md:aspect-[4/3] bg-neutral-900 p-4 sm:p-6"
                    >
                        <img
                            src={project.image}
                            alt={project.title}
                            loading="lazy"
                            className="w-full h-full object-contain group-hover:scale-105 transition-all duration-700 grayscale-[50%] group-hover:grayscale-0 opacity-80 group-hover:opacity-100"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-60 pointer-events-none" />

                        <div className="absolute bottom-6 right-6 p-4 rounded-full bg-neutral-800/10 backdrop-blur-md border border-neutral-800/30 text-neutral-300 opacity-0 translate-y-3 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500">
                            <Rocket className="w-6 h-6 animate-pulse" />
                        </div>
                    </a>
                </Tilt>
            </motion.div>
        </div>
    );
};

const Timeline = () => {
    const linesRef = useRef(null);
    const { scrollYProgress } = useScroll({ target: linesRef, offset: ['start 0.6', 'end 0.6'] });
    const lineScale = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });
    let projectCounter = 0;

    return (
        <section id="projects" className="w-full bg-black py-16 sm:py-20 md:py-24 px-4 sm:px-6 md:px-20 overflow-hidden relative">
            <div className="max-w-7xl mx-auto relative">
                {/* Section Header */}
                <div className="flex flex-col items-center mb-16 sm:mb-24">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        viewport={{ once: true }}
                        className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-neutral-800/30 bg-neutral-800/10 text-neutral-500 mb-6"
                    >
                        <Calendar className="w-4 h-4" />
                        <span className="text-sm font-semibold tracking-wider uppercase">Projects & Features</span>
                    </motion.div>
                    <h2 className="text-3xl sm:text-4xl md:text-6xl font-black text-center text-white mb-6 tracking-tighter">
                        <SplitText text="EVOLUTION OF" /> <SplitText text="CRAFT" delay={0.2} wordClassName="text-neutral-500" />
                    </h2>
                    <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: 100 }}
                        transition={{ duration: 0.8, delay: 0.2 }}
                        viewport={{ once: true }}
                        className="h-1.5 bg-neutral-600 rounded-full mb-8"
                    />
                    <motion.p
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        transition={{ duration: 0.5, delay: 0.3 }}
                        viewport={{ once: true }}
                        className="text-neutral-500 text-center max-w-2xl text-base sm:text-lg px-4"
                    >
                        Brand pages, founder conversations and finance storytelling — work that sits where business meets content.
                    </motion.p>
                </div>

                <div ref={linesRef} className="relative">
                    {/* Central Connecting Line — draws as you scroll */}
                    <div className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px bg-neutral-900 -translate-x-1/2 z-0" />
                    <motion.div
                        style={{ scaleY: lineScale }}
                        className="hidden md:block absolute left-1/2 top-0 bottom-0 w-px origin-top bg-gradient-to-b from-neutral-400 via-neutral-600 to-transparent -translate-x-1/2 z-0"
                    />

                    {/* Timeline Items */}
                    <div className="relative z-10">
                        {timelineData.map((group, groupIdx) => (
                            <div key={groupIdx} className="relative mb-20 sm:mb-32 last:mb-0">
                                {/* Year Marker */}
                                <motion.div
                                    initial={{ scale: 0.6, opacity: 0 }}
                                    whileInView={{ scale: 1, opacity: 1 }}
                                    viewport={{ once: true }}
                                    transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                                    className="flex justify-center mb-12 sm:mb-16 relative z-20"
                                >
                                    <div className="px-6 sm:px-8 py-2.5 sm:py-3 rounded-full border border-neutral-800/30 bg-neutral-900 text-neutral-500 font-bold text-lg sm:text-xl shadow-2xl shadow-neutral-900/40 relative group overflow-hidden">
                                        <div className="absolute inset-0 bg-neutral-800/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                                        <span className="relative z-10">{group.year}</span>
                                    </div>
                                </motion.div>

                                {/* Projects in this year */}
                                <div className="space-y-20 md:space-y-0">
                                    {group.projects.map((project, projIdx) => {
                                        const isEven = projectCounter % 2 === 0;
                                        projectCounter++;
                                        return (
                                            <TimelineProject
                                                key={projIdx}
                                                project={project}
                                                isEven={isEven}
                                            />
                                        );
                                    })}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Final CTA */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.6, ease: EASE }}
                    viewport={{ once: true }}
                    className="mt-20 sm:mt-32 p-6 sm:p-8 md:p-12 rounded-3xl border border-neutral-800 bg-neutral-900/30 text-center relative overflow-hidden group z-10"
                >
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-neutral-600 to-transparent opacity-50" />
                    <div className="relative z-10">
                        <h3 className="text-2xl sm:text-3xl font-bold text-white mb-4">The journey continues...</h3>
                        <p className="text-neutral-500 text-sm sm:text-base mb-8 max-w-xl mx-auto">Open to scriptwriting, AI content and creative strategy work.</p>
                        <Magnetic>
                            <a
                                href="/resume.pdf"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="w-full sm:w-auto px-8 py-4 bg-neutral-600 hover:bg-neutral-500 text-white rounded-2xl font-bold transition-all hover:scale-105 shadow-xl shadow-neutral-800/20 inline-block"
                            >
                                View Resume
                            </a>
                        </Magnetic>
                    </div>
                    <div className="absolute -bottom-20 -right-20 w-64 h-64 bg-neutral-800/10 rounded-full blur-3xl group-hover:bg-neutral-600/20 transition-colors duration-700" />
                </motion.div>
            </div>
        </section>
    );
};

export default Timeline;
