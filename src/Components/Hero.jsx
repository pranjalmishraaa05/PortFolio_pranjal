import React, { useEffect, useRef } from 'react';
import {
    motion,
    animate,
    useMotionValue,
    useReducedMotion,
    useScroll,
    useSpring,
    useTransform,
} from 'framer-motion';
import { EncryptedText } from './ui/encrypted-text';
import { BackgroundBeamsWithCollision } from './ui/background-beams-with-collision';
import { Counter, EASE, Magnetic } from './ui/motion-kit';

const chips = [
    { label: 'Scriptwriter · 9 Brands', pos: '-left-6 sm:-left-16 top-14', depth: 60, delay: 0 },
    { label: 'AI Content · 3M+ Views', pos: '-right-4 sm:-right-12 top-1/2', depth: 90, delay: 1.2 },
    { label: 'Founder · Nexora', pos: '-left-2 sm:-left-10 bottom-24', depth: 40, delay: 2.4 },
];

const Hero = () => {
    const reduce = useReducedMotion();
    const heroRef = useRef(null);

    // Scroll-linked movement: the portrait sinks and tilts away as you scroll past
    const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
    const photoY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 160]);
    const photoRotate = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -6]);
    const photoScale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 0.88]);
    const textY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -90]);
    const fade = useTransform(scrollYProgress, [0, 0.85], [1, 0]);

    // Mouse-linked "head & body" movement
    const mx = useMotionValue(0);
    const my = useMotionValue(0);
    const smx = useSpring(mx, { stiffness: 70, damping: 18 });
    const smy = useSpring(my, { stiffness: 70, damping: 18 });
    const rotY = useTransform(smx, [-0.5, 0.5], [-14, 14]);
    const rotX = useTransform(smy, [-0.5, 0.5], [10, -10]);
    const imgX = useTransform(smx, (v) => v * -26);
    const imgY = useTransform(smy, (v) => v * -20);
    const glowX = useTransform(smx, (v) => v * 60);
    const glowY = useTransform(smy, (v) => v * 60);
    const glare = useTransform(
        [smx, smy],
        ([a, b]) => `radial-gradient(circle at ${(a + 0.5) * 100}% ${(b + 0.5) * 100}%, rgba(255,255,255,0.18), transparent 50%)`
    );

    useEffect(() => {
        if (reduce) return;
        // Touch devices: a slow idle sway so the portrait never feels static
        if (!window.matchMedia('(pointer: fine)').matches) {
            const a = animate(mx, [-0.2, 0.2, -0.2], { duration: 9, repeat: Infinity, ease: 'easeInOut' });
            const b = animate(my, [0.1, -0.15, 0.1], { duration: 7, repeat: Infinity, ease: 'easeInOut' });
            return () => {
                a.stop();
                b.stop();
            };
        }
        const move = (e) => {
            mx.set(e.clientX / window.innerWidth - 0.5);
            my.set(e.clientY / window.innerHeight - 0.5);
        };
        window.addEventListener('pointermove', move, { passive: true });
        return () => window.removeEventListener('pointermove', move);
    }, [reduce, mx, my]);

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: { opacity: 1, transition: { staggerChildren: 0.2, delayChildren: 0.5 } },
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 30, filter: 'blur(10px)' },
        visible: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.9, ease: EASE } },
    };

    return (
        <section id="home" ref={heroRef} className="relative">
            <BackgroundBeamsWithCollision className="min-h-screen py-24 sm:py-20 px-4 sm:px-6 md:px-8 flex items-center justify-center overflow-hidden">
                <div className="max-w-7xl w-full grid grid-cols-1 lg:grid-cols-2 gap-14 sm:gap-12 lg:gap-24 items-center relative z-20">

                    {/* Left Content */}
                    <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        animate="visible"
                        style={{ y: textY, opacity: fade }}
                        className="flex flex-col gap-7 sm:gap-8 order-2 lg:order-1"
                    >
                        <motion.div variants={itemVariants} className="space-y-2">
                            <span className="text-neutral-500 font-medium tracking-[0.2em] uppercase text-sm flex items-center gap-3">
                                <span className="relative flex h-2 w-2">
                                    <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 animate-ping" />
                                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
                                </span>
                                Script Writer · AI Content · Creative Strategy
                            </span>
                            <h1 className="text-5xl sm:text-6xl md:text-8xl font-bold tracking-tighter text-white leading-[0.9]">
                                <EncryptedText
                                    text="PRANJAL MISHRA"
                                    className="text-transparent bg-clip-text bg-gradient-to-r from-neutral-300 via-neutral-100 to-neutral-500"
                                    revealDelayMs={50}
                                    flipDelayMs={40}
                                    startDelay={1000}
                                />
                            </h1>
                        </motion.div>

                        <motion.div variants={itemVariants} className="relative">
                            <h2 className="text-4xl sm:text-5xl md:text-7xl font-['Sacramento'] text-transparent bg-clip-text bg-gradient-to-r from-neutral-200 to-neutral-500">
                                Scriptwriter & Entrepreneur
                            </h2>
                            <p className="max-w-md text-neutral-400 text-base sm:text-lg md:text-xl font-light leading-relaxed mt-4">
                                I write <span className="text-white">AI content people actually watch</span> — from brand scripts for{' '}
                                <span className="text-white">KFC, Meesho and Pantene</span> to an Instagram content IP that reached{' '}
                                <span className="text-white">3M+ monthly views</span>. BBA Entrepreneurship student at Rishihood University and founder at heart.
                            </p>
                        </motion.div>

                        <motion.div variants={itemVariants} className="flex flex-col sm:flex-row sm:flex-wrap gap-6 items-start sm:items-center pt-2 sm:pt-4">
                            <Magnetic className="w-full sm:w-auto">
                                <a
                                    href="#projects"
                                    className="block w-full sm:w-auto text-center px-7 sm:px-8 py-3.5 sm:py-4 bg-white text-black font-semibold rounded-full hover:bg-neutral-200 transition-all transform hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(255,255,255,0.3)]"
                                >
                                    View Projects
                                </a>
                            </Magnetic>
                            <div className="flex gap-6 sm:gap-8 border-t sm:border-t-0 sm:border-l border-neutral-800 pt-4 sm:pt-0 sm:pl-8 w-full sm:w-auto">
                                <div className="text-center">
                                    <span className="block text-2xl font-bold h-8"><Counter to={3} suffix="M+" /></span>
                                    <span className="text-[10px] text-neutral-500 uppercase tracking-widest">Monthly Views</span>
                                </div>
                                <div className="text-center">
                                    <span className="block text-2xl font-bold h-8"><Counter to={9} /></span>
                                    <span className="text-[10px] text-neutral-500 uppercase tracking-widest">Brands</span>
                                </div>
                                <div className="text-center">
                                    <span className="block text-2xl font-bold h-8"><Counter to={3} /></span>
                                    <span className="text-[10px] text-neutral-500 uppercase tracking-widest">Ventures</span>
                                </div>
                            </div>
                        </motion.div>
                    </motion.div>

                    {/* Right Visual — the living portrait */}
                    <motion.div
                        style={{ y: photoY, rotate: photoRotate, scale: photoScale }}
                        className="relative order-1 lg:order-2 flex justify-center items-center"
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.8, rotate: 5, y: 60 }}
                            animate={{ opacity: 1, scale: 1, rotate: 0, y: 0 }}
                            transition={{ duration: 1.4, delay: 0.3, ease: EASE }}
                        >
                            {/* float */}
                            <motion.div
                                animate={reduce ? undefined : { y: [0, -15, 0] }}
                                transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                                style={{ perspective: 1200 }}
                            >
                                {/* head / body tilt */}
                                <motion.div
                                    style={{ rotateX: rotX, rotateY: rotY, transformStyle: 'preserve-3d' }}
                                    className="relative group"
                                >
                                    <motion.div
                                        style={{ x: glowX, y: glowY }}
                                        className="absolute -inset-4 bg-gradient-to-r from-neutral-800 via-neutral-600 to-neutral-900 rounded-[2.5rem] blur-2xl opacity-25 group-hover:opacity-50 transition-opacity duration-500"
                                    />

                                    {/* breathing */}
                                    <motion.div
                                        animate={reduce ? undefined : { scale: [1, 1.015, 1] }}
                                        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
                                        className="relative w-[280px] h-[370px] sm:w-[360px] sm:h-[500px] md:w-[400px] md:h-[550px] rounded-[2rem] overflow-hidden border border-neutral-800/50 backdrop-blur-sm shadow-2xl"
                                    >
                                        <motion.img
                                            src="/projects/mainpic.png"
                                            alt="Pranjal Mishra"
                                            style={{ x: imgX, y: imgY }}
                                            className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-[filter] duration-700 scale-110"
                                        />
                                        <motion.div aria-hidden className="absolute inset-0 pointer-events-none" style={{ background: glare }} />
                                        <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
                                            <p className="text-white/70 text-xs tracking-widest uppercase font-medium">Currently based in India</p>
                                        </div>
                                    </motion.div>

                                    {/* floating role chips at different depths */}
                                    {chips.map((c, i) => (
                                        <motion.div
                                            key={c.label}
                                            initial={{ opacity: 0, scale: 0.6 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ delay: 1.6 + i * 0.2, duration: 0.8, ease: EASE }}
                                            style={{ translateZ: c.depth }}
                                            className={`absolute ${c.pos} z-30 hidden sm:block`}
                                        >
                                            <motion.span
                                                animate={reduce ? undefined : { y: [0, -10, 0] }}
                                                transition={{ duration: 5, delay: c.delay, repeat: Infinity, ease: 'easeInOut' }}
                                                className="block whitespace-nowrap px-4 py-2 rounded-full bg-black/70 backdrop-blur-md border border-white/10 text-[11px] uppercase tracking-widest text-neutral-200 shadow-xl"
                                            >
                                                {c.label}
                                            </motion.span>
                                        </motion.div>
                                    ))}

                                    <motion.div
                                        animate={{ rotate: 360 }}
                                        transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                                        style={{ translateZ: 30 }}
                                        className="absolute -top-10 -right-10 w-24 h-24 border border-neutral-700/40 rounded-full"
                                    />
                                </motion.div>
                            </motion.div>
                        </motion.div>
                    </motion.div>
                </div>

                {/* Scroll Indicator */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 2 }}
                    className="absolute bottom-6 sm:bottom-10 left-1/2 -translate-x-1/2 hidden sm:flex flex-col items-center gap-2 pointer-events-none"
                >
                    <div className="w-6 h-10 border-2 border-neutral-800 rounded-full flex justify-center p-1">
                        <motion.div
                            animate={{ y: [0, 12, 0] }}
                            transition={{ duration: 1.5, repeat: Infinity }}
                            className="w-1.5 h-1.5 bg-neutral-500 rounded-full"
                        />
                    </div>
                </motion.div>
            </BackgroundBeamsWithCollision>
        </section>
    );
};

export default Hero;
