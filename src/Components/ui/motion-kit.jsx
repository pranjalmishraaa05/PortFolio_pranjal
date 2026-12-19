import React, { useEffect, useRef, useState } from 'react';
import {
    motion,
    animate,
    useInView,
    useMotionValue,
    useReducedMotion,
    useScroll,
    useSpring,
    useTransform,
} from 'framer-motion';
import { cn } from '../../lib/utils';

export const EASE = [0.16, 1, 0.3, 1];

/* Fade + rise + un-blur when scrolled into view */
export const Reveal = ({ children, className, delay = 0, y = 40, x = 0, amount = 0.2, as = 'div' }) => {
    const Comp = motion[as];
    return (
        <Comp
            className={className}
            initial={{ opacity: 0, y, x, filter: 'blur(8px)' }}
            whileInView={{ opacity: 1, y: 0, x: 0, filter: 'blur(0px)' }}
            viewport={{ once: true, amount }}
            transition={{ duration: 0.9, delay, ease: EASE }}
        >
            {children}
        </Comp>
    );
};

/* Stagger container + child variant */
export const Stagger = ({ children, className, stagger = 0.08, delay = 0, amount = 0.15 }) => (
    <motion.div
        className={className}
        initial="hidden"
        whileInView="show"
        viewport={{ once: true, amount }}
        variants={{ hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }}
    >
        {children}
    </motion.div>
);

export const itemUp = {
    hidden: { opacity: 0, y: 30, scale: 0.96 },
    show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.7, ease: EASE } },
};

/* Masked word-by-word slide up */
export const SplitText = ({ text, className, wordClassName, delay = 0, stagger = 0.05, onMount = false }) => {
    const words = text.split(' ');
    const trigger = onMount ? { animate: 'show' } : { whileInView: 'show', viewport: { once: true, amount: 0.5 } };
    return (
        <motion.span
            className={cn('inline-block', className)}
            initial="hidden"
            {...trigger}
            variants={{ hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }}
            aria-label={text}
        >
            {words.map((w, i) => (
                <span key={i} aria-hidden className="inline-block overflow-hidden align-bottom pb-[0.1em] -mb-[0.1em]">
                    <motion.span
                        className={cn('inline-block', wordClassName)}
                        variants={{
                            hidden: { y: '110%', rotate: 6 },
                            show: { y: '0%', rotate: 0, transition: { duration: 0.9, ease: EASE } },
                        }}
                    >
                        {w}
                        {i < words.length - 1 ? ' ' : ''}
                    </motion.span>
                </span>
            ))}
        </motion.span>
    );
};

/* Scroll-scrubbed word highlight. Wrap emphasised phrases in **double stars**. */
const ScrubWord = ({ progress, range, children, highlight, reduce }) => {
    const opacity = useTransform(progress, range, [0.15, 1]);
    return (
        <motion.span
            style={{ opacity: reduce ? 1 : opacity }}
            className={highlight ? 'text-white font-semibold' : undefined}
        >
            {children}{' '}
        </motion.span>
    );
};

export const ScrollRevealText = ({ text, className }) => {
    const ref = useRef(null);
    const reduce = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.9', 'end 0.55'] });
    const tokens = text
        .split('**')
        .flatMap((chunk, i) => chunk.split(' ').filter(Boolean).map((w) => ({ w, hl: i % 2 === 1 })));
    return (
        <p ref={ref} className={className}>
            {tokens.map((t, i) => (
                <ScrubWord
                    key={i}
                    progress={scrollYProgress}
                    range={[i / tokens.length, (i + 1) / tokens.length]}
                    highlight={t.hl}
                    reduce={reduce}
                >
                    {t.w}
                </ScrubWord>
            ))}
        </p>
    );
};

/* Element drifts toward the cursor */
export const Magnetic = ({ children, className, strength = 0.35 }) => {
    const ref = useRef(null);
    const reduce = useReducedMotion();
    const x = useSpring(0, { stiffness: 220, damping: 15, mass: 0.3 });
    const y = useSpring(0, { stiffness: 220, damping: 15, mass: 0.3 });
    const onMove = (e) => {
        if (reduce || e.pointerType !== 'mouse' || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * strength);
        y.set((e.clientY - (r.top + r.height / 2)) * strength);
    };
    const reset = () => {
        x.set(0);
        y.set(0);
    };
    return (
        <motion.div ref={ref} onPointerMove={onMove} onPointerLeave={reset} style={{ x, y }} className={cn('inline-block', className)}>
            {children}
        </motion.div>
    );
};

/* 3D tilt card with a cursor-following glare */
export const Tilt = ({ children, className, innerClassName, max = 10, scale = 1.02, glare = true }) => {
    const reduce = useReducedMotion();
    const px = useMotionValue(0.5);
    const py = useMotionValue(0.5);
    const sx = useSpring(px, { stiffness: 150, damping: 20 });
    const sy = useSpring(py, { stiffness: 150, damping: 20 });
    const rotateY = useTransform(sx, [0, 1], [-max, max]);
    const rotateX = useTransform(sy, [0, 1], [max, -max]);
    const glareBg = useTransform(
        [sx, sy],
        ([gx, gy]) => `radial-gradient(circle at ${gx * 100}% ${gy * 100}%, rgba(255,255,255,0.16), transparent 55%)`
    );
    const [hover, setHover] = useState(false);

    const onMove = (e) => {
        if (reduce || e.pointerType !== 'mouse') return;
        const r = e.currentTarget.getBoundingClientRect();
        px.set((e.clientX - r.left) / r.width);
        py.set((e.clientY - r.top) / r.height);
        setHover(true);
    };
    const onLeave = () => {
        px.set(0.5);
        py.set(0.5);
        setHover(false);
    };

    return (
        <div className={className} style={{ perspective: 1000 }}>
            <motion.div
                onPointerMove={onMove}
                onPointerLeave={onLeave}
                whileHover={reduce ? undefined : { scale }}
                transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
                className={cn('relative h-full w-full', innerClassName)}
            >
                {children}
                {glare && (
                    <motion.div
                        aria-hidden
                        className="pointer-events-none absolute inset-0 z-30 rounded-[inherit] transition-opacity duration-300"
                        style={{ background: glareBg, opacity: hover ? 1 : 0 }}
                    />
                )}
            </motion.div>
        </div>
    );
};

/* Count up once in view */
export const Counter = ({ to, suffix = '', duration = 1.8 }) => {
    const ref = useRef(null);
    const inView = useInView(ref, { once: true });
    const reduce = useReducedMotion();
    const [val, setVal] = useState(reduce ? to : 0);
    useEffect(() => {
        if (!inView || reduce) return;
        const c = animate(0, to, { duration, ease: EASE, onUpdate: (v) => setVal(Math.round(v)) });
        return () => c.stop();
    }, [inView, reduce, to, duration]);
    return (
        <span ref={ref}>
            {val.toLocaleString('en-US')}
            {suffix}
        </span>
    );
};

/* Thin progress bar along the top of the viewport */
export const ScrollProgress = () => {
    const { scrollYProgress } = useScroll();
    const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });
    return (
        <motion.div
            aria-hidden
            style={{ scaleX }}
            className="fixed top-0 left-0 right-0 h-[2px] origin-left z-[120] bg-gradient-to-r from-neutral-700 via-white to-neutral-700"
        />
    );
};

/* Soft spotlight + ring that follow the mouse (fine pointers only) */
export const CursorFollower = () => {
    const reduce = useReducedMotion();
    const [enabled, setEnabled] = useState(false);
    const [active, setActive] = useState(false);
    const gx = useSpring(-600, { stiffness: 90, damping: 25, mass: 0.5 });
    const gy = useSpring(-600, { stiffness: 90, damping: 25, mass: 0.5 });
    const rx = useSpring(-100, { stiffness: 600, damping: 40 });
    const ry = useSpring(-100, { stiffness: 600, damping: 40 });

    useEffect(() => {
        if (reduce || !window.matchMedia('(pointer: fine)').matches) return;
        setEnabled(true);
        const move = (e) => {
            gx.set(e.clientX);
            gy.set(e.clientY);
            rx.set(e.clientX);
            ry.set(e.clientY);
            setActive(!!e.target.closest?.('a, button'));
        };
        window.addEventListener('pointermove', move, { passive: true });
        return () => window.removeEventListener('pointermove', move);
    }, [reduce, gx, gy, rx, ry]);

    if (!enabled) return null;
    return (
        <>
            <motion.div
                aria-hidden
                className="pointer-events-none fixed top-0 left-0 z-[90] w-[520px] h-[520px] -ml-[260px] -mt-[260px] rounded-full mix-blend-screen"
                style={{ x: gx, y: gy, background: 'radial-gradient(circle, rgba(255,255,255,0.05), transparent 60%)' }}
            />
            <motion.div
                aria-hidden
                className="pointer-events-none fixed top-0 left-0 z-[130] w-8 h-8 -ml-4 -mt-4 rounded-full border border-white/60 mix-blend-difference"
                style={{ x: rx, y: ry }}
                animate={{ scale: active ? 1.8 : 1, backgroundColor: active ? 'rgba(255,255,255,1)' : 'rgba(255,255,255,0)' }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            />
        </>
    );
};

/* Cursor particle trail (fine pointers only, paused when idle) */
export const ParticleTrail = ({ gold = false }) => {
    const ref = useRef(null);
    const reduce = useReducedMotion();
    const goldRef = useRef(gold);
    goldRef.current = gold;

    useEffect(() => {
        if (reduce || !window.matchMedia('(pointer: fine)').matches) return;
        const canvas = ref.current;
        const ctx = canvas.getContext('2d');
        const dpr = Math.min(window.devicePixelRatio, 2);
        const size = () => {
            canvas.width = window.innerWidth * dpr;
            canvas.height = window.innerHeight * dpr;
        };
        size();
        let parts = [];
        let raf = 0;
        const tick = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            parts = parts.filter((p) => (p.life -= 0.022) > 0);
            for (const p of parts) {
                p.x += p.vx;
                p.y += p.vy;
                p.vy += 0.03;
                ctx.globalAlpha = p.life;
                ctx.fillStyle = p.c;
                ctx.beginPath();
                ctx.arc(p.x * dpr, p.y * dpr, p.r * dpr * p.life, 0, Math.PI * 2);
                ctx.fill();
            }
            raf = parts.length ? requestAnimationFrame(tick) : 0;
        };
        const onMove = (e) => {
            if (e.pointerType !== 'mouse') return;
            const palette = goldRef.current ? ['#ffd54a', '#d8a94b', '#fff3c4'] : ['#ffffff', '#a3a3a3', '#9b6cff'];
            for (let i = 0; i < 2; i++) {
                parts.push({
                    x: e.clientX, y: e.clientY,
                    vx: (Math.random() - 0.5) * 1.2, vy: (Math.random() - 0.5) * 1.2 - 0.4,
                    r: 1 + Math.random() * 2, life: 1, c: palette[(Math.random() * 3) | 0],
                });
            }
            if (parts.length > 160) parts.splice(0, parts.length - 160);
            if (!raf) raf = requestAnimationFrame(tick);
        };
        window.addEventListener('pointermove', onMove, { passive: true });
        window.addEventListener('resize', size);
        return () => {
            cancelAnimationFrame(raf);
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('resize', size);
        };
    }, [reduce]);

    return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 w-full h-full z-[125]" />;
};
