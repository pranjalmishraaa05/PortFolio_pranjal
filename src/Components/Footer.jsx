import React from 'react'
import { motion } from 'framer-motion'
import { ArrowUpRight, ArrowUp, Linkedin, Globe } from 'lucide-react'
import { EASE, Magnetic } from './ui/motion-kit'

const EMAIL = 'pranjal.mishra2024@makers.rishihood.edu.in'

const Letters = ({ text, className, delay = 0 }) => (
    <motion.span
        className={`inline-flex overflow-hidden ${className}`}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount: 0.6 }}
        variants={{ hidden: {}, show: { transition: { staggerChildren: 0.04, delayChildren: delay } } }}
        aria-label={text}
    >
        {text.split('').map((c, i) => (
            <motion.span
                key={i}
                aria-hidden
                className="inline-block"
                variants={{ hidden: { y: '100%' }, show: { y: '0%', transition: { duration: 0.8, ease: EASE } } }}
            >
                {c === ' ' ? ' ' : c}
            </motion.span>
        ))}
    </motion.span>
)

const UnderlineLink = ({ href, children, className = '', ...rest }) => (
    <a href={href} className={`group relative inline-block hover:text-white transition-colors ${className}`} {...rest}>
        {children}
        <span className="absolute left-0 -bottom-1 h-px w-full origin-right scale-x-0 bg-white transition-transform duration-500 group-hover:origin-left group-hover:scale-x-100" />
    </a>
)

const GetInTouch = ({ size, id, arrowClass }) => (
    <Magnetic strength={0.4}>
        <motion.a
            href={`mailto:${EMAIL}`}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            className={`relative ${size} group cursor-pointer block`}
            aria-label="Email Pranjal"
        >
            {/* communication portal */}
            <span aria-hidden className="absolute -inset-5 rounded-full bg-[conic-gradient(from_0deg,transparent,#ffd54a55,transparent,#9b6cff66,transparent)] animate-[spin_5s_linear_infinite] blur-md opacity-70 group-hover:opacity-100 transition-opacity" />
            <span aria-hidden className="absolute -inset-1 rounded-full border border-white/10 animate-[spin_12s_linear_infinite_reverse] [border-style:dashed]" />
            <span aria-hidden className="absolute inset-[18%] rounded-full bg-black shadow-[inset_0_0_30px_rgba(155,108,255,0.45)]" />
            <div className="absolute inset-0 animate-[spin_10s_linear_infinite] group-hover:[animation-duration:4s]">
                <svg viewBox="0 0 100 100" width="100%" height="100%">
                    <defs>
                        <path id={id} d="M 50, 50 m -37, 0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0" />
                    </defs>
                    <text fontSize="11.5" fill="white">
                        <textPath xlinkHref={`#${id}`} className="uppercase tracking-widest font-mono font-bold">
                            Get in touch • Get in touch •
                        </textPath>
                    </text>
                </svg>
            </div>
            <div className="absolute inset-[22%] rounded-full bg-transparent group-hover:bg-white transition-colors duration-300 flex items-center justify-center">
                <ArrowUpRight className={`${arrowClass} group-hover:text-black group-hover:rotate-45 transition-all duration-300`} />
            </div>
        </motion.a>
    </Magnetic>
)

const Footer = () => {
    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' })
    }

    return (
        <footer id="contact" className="w-full bg-black text-white pt-16 sm:pt-20 pb-8 px-4 sm:px-6 md:px-20 overflow-hidden relative">
            <div className="max-w-7xl mx-auto flex flex-col gap-16">

                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, ease: EASE }}
                    className="max-w-2xl text-lg sm:text-xl text-neutral-400 font-light leading-relaxed"
                >
                    I bring a founder's ownership, a storyteller's eye and an operator's consistency. If you need scripts, AI content or creative strategy that people actually watch, I'd love to hear from you.
                </motion.p>

                <div className="relative">
                    <h2 className="text-5xl sm:text-6xl md:text-[10rem] font-bold uppercase leading-none tracking-tighter text-center md:text-left">
                        <Letters text="LET'S WORK" />
                    </h2>
                    <motion.div
                        initial={{ opacity: 0, x: -60 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 1.2, delay: 0.5, ease: EASE }}
                        className="flex justify-center md:justify-start md:pl-40 -mt-4 md:-mt-12 relative z-20"
                    >
                        <span className="text-5xl sm:text-6xl md:text-[10rem] text-neutral-500 font-['Sacramento']">
                            Together !
                        </span>
                    </motion.div>

                    <div className="hidden md:flex justify-end -mt-24">
                        <GetInTouch size="w-40 h-40" id="circle" arrowClass="w-10 h-10 text-neutral-600" />
                    </div>
                </div>

                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    className="flex flex-col gap-8"
                >
                    <motion.div
                        initial={{ scaleX: 0 }}
                        whileInView={{ scaleX: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 1.2, ease: EASE }}
                        className="w-full h-px bg-neutral-800 origin-left"
                    />
                    <div className="flex flex-col md:flex-row justify-between items-center gap-6 text-base sm:text-lg md:text-xl text-neutral-300">
                        <UnderlineLink href={`mailto:${EMAIL}`} className="break-all text-center md:text-left">
                            {EMAIL}
                        </UnderlineLink>
                        <div className="flex items-center gap-6">
                            <UnderlineLink href="tel:+917235040768">+91 7235040768</UnderlineLink>
                            <Magnetic>
                                <a href="https://www.linkedin.com/in/pranjal-mishra-346618323/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="w-10 h-10 rounded-full border border-neutral-700 hover:bg-white hover:text-black flex items-center justify-center transition-colors">
                                    <Linkedin className="w-4 h-4" />
                                </a>
                            </Magnetic>
                            <Magnetic>
                                <a href="http://nexorabuildweb.in/" target="_blank" rel="noopener noreferrer" aria-label="Nexora website" className="w-10 h-10 rounded-full border border-neutral-700 hover:bg-white hover:text-black flex items-center justify-center transition-colors">
                                    <Globe className="w-4 h-4" />
                                </a>
                            </Magnetic>
                        </div>
                    </div>
                </motion.div>

                <div className="md:hidden flex justify-center py-10">
                    <GetInTouch size="w-32 h-32" id="circleMobile" arrowClass="w-8 h-8 text-purple-600" />
                </div>

                <div className="flex flex-col md:flex-row justify-between items-center gap-4 pt-8 border-t border-neutral-800">
                    <p className="text-neutral-500 text-sm">Copyright 2026 by Pranjal Mishra</p>
                    <h3 className="text-2xl font-bold tracking-wider">PRANJAL</h3>
                    <Magnetic>
                        <button
                            onClick={scrollToTop}
                            className="flex items-center gap-2 text-neutral-400 hover:text-white transition-colors group"
                        >
                            <span className="text-sm">Back on top</span>
                            <div className="w-8 h-8 rounded-full border border-neutral-600 group-hover:border-white group-hover:bg-white group-hover:text-black flex items-center justify-center transition-colors">
                                <ArrowUp className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform" />
                            </div>
                        </button>
                    </Magnetic>
                </div>

            </div>
        </footer>
    )
}

export default Footer
