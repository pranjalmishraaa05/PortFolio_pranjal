import React from 'react'
import { motion } from 'framer-motion'
import { Rocket, Clapperboard, Handshake } from 'lucide-react'
import { Vortex } from './ui/vortex'
import { ScrollRevealText, SplitText, Stagger, itemUp } from './ui/motion-kit'

const story = [
    "I'm Pranjal — a **scriptwriter** who writes AI content people actually watch, and a **BBA Entrepreneurship student at Rishihood University** who learns best by building. I use AI image and video tools hands-on, so every script is written for how it will be made and watched.",
    "At **The Zyra** I created and scaled an Instagram AI content IP for Vahan to **3M+ monthly views** and delivered AI-led content for KFC, Meesho and CARS24. At **Unfiltrr** I ran the AI studio's day-to-day as Project Manager, owning performance creatives for Virohan, Wiom, Suncity and LoanMukt. As a freelancer I've written scripts for **Meesho, KFC, Pantene, Virohan and Wiom**.",
    "Today I co-lead **Elite Vendz**, an automated beverage-vending venture for high-footfall locations, and run **Nexora**, a web development agency helping startups and small businesses grow their online presence. Before that I founded **Lehzaaa**, a fashion-tech platform connecting emerging designers with budget-conscious shoppers.",
    "Along the way I've worked on college campaign and podcast shoots, led outreach for the Finance Club, interned in sales at JMES Nagpur and produced two short films that crossed **6,000+ views**. Next, I want to grow into **owning creative strategy**.",
]

const pillars = [
    { icon: Rocket, title: 'Builder', text: 'Three ventures across automated retail, web development and fashion tech.' },
    { icon: Clapperboard, title: 'Storyteller', text: 'Scripts for 9 brands across Reels, YouTube, performance ads and AI short films.' },
    { icon: Handshake, title: 'Operator', text: "Ran a creative team's day-to-day delivery and built the studio's task-tracking tool." },
]

const Myself = () => {
    return (
        <section id="about" className="w-full bg-black text-white relative overflow-hidden">
            <div className="min-h-[44rem] md:min-h-[50rem] w-full rounded-md overflow-hidden">
                <Vortex
                    backgroundColor="black"
                    rangeY={800}
                    particleCount={500}
                    baseHue={0}
                    hue={0}
                    className="flex items-start md:items-center flex-col justify-center px-4 sm:px-6 md:px-10 py-16 md:py-24 w-full h-full"
                >
                    <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start gap-8 sm:gap-12 relative z-20">

                        <div className="flex items-center gap-4 sm:gap-6 md:w-1/3">
                            <h2 className="text-3xl sm:text-4xl md:text-6xl font-bold uppercase tracking-tighter">
                                <SplitText text="About Me" wordClassName="bg-clip-text text-transparent bg-gradient-to-b from-neutral-50 to-neutral-400" />
                            </h2>
                            <div className="hidden md:block">
                                <svg width="100" height="20" viewBox="0 0 100 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <motion.path
                                        d="M0 10H98M98 10L88 1M98 10L88 19"
                                        stroke="white"
                                        strokeWidth="1.5"
                                        initial={{ pathLength: 0 }}
                                        whileInView={{ pathLength: 1 }}
                                        viewport={{ once: true }}
                                        transition={{ duration: 1.2, delay: 0.4, ease: 'easeInOut' }}
                                    />
                                </svg>
                            </div>
                        </div>

                        <div className="md:w-2/3 max-w-3xl md:max-w-none space-y-6 sm:space-y-8 text-base sm:text-lg md:text-xl text-neutral-300 leading-relaxed font-light">
                            {story.map((p, i) => (
                                <ScrollRevealText key={i} text={p} />
                            ))}

                            <Stagger className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4" stagger={0.12}>
                                {pillars.map(({ icon: Icon, title, text }) => (
                                    <motion.div
                                        key={title}
                                        variants={itemUp}
                                        whileHover={{ y: -6 }}
                                        className="group rounded-2xl border border-neutral-800 bg-neutral-900/60 backdrop-blur-sm p-5 hover:border-neutral-600 transition-colors"
                                    >
                                        <Icon className="w-5 h-5 text-neutral-400 group-hover:text-white group-hover:-rotate-12 transition-all duration-300 mb-3" />
                                        <h3 className="text-white font-semibold text-base mb-1">{title}</h3>
                                        <p className="text-neutral-500 text-sm leading-relaxed">{text}</p>
                                    </motion.div>
                                ))}
                            </Stagger>
                        </div>

                    </div>
                </Vortex>
            </div>
        </section>
    )
}

export default Myself
