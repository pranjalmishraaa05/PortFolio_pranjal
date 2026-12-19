import React, { useEffect, useState } from 'react';
import { motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '../lib/utils';

const navLinks = [
    { name: 'Home', href: '/#home', scrollId: 'home', hideOnMobile: true },
    { name: 'About', href: '/#about', scrollId: 'about' },
    { name: 'Work', href: '/#experience', scrollId: 'experience' },
    { name: 'Projects', href: '/#projects', scrollId: 'projects' },
    { name: 'Contact', href: '/#contact', scrollId: 'contact' },
    { name: 'Resume', href: '/resume', isPage: true }
];

const sectionIds = ['home', 'about', 'experience', 'projects', 'skills', 'education', 'contact'];
// sections without their own link light up the closest one
const linkFor = { skills: 'projects', education: 'projects' };

const Navbar = () => {
    const location = useLocation();
    const isHomePage = location.pathname === '/';
    const isResumePage = location.pathname === '/resume';

    const [hoveredLink, setHoveredLink] = useState(null);
    const [active, setActive] = useState('home');
    const [hidden, setHidden] = useState(false);

    const { scrollY } = useScroll();
    useMotionValueEvent(scrollY, 'change', (y) => {
        const prev = scrollY.getPrevious() ?? 0;
        setHidden(y > prev && y > 400);
    });

    useEffect(() => {
        if (!isHomePage) return;
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) setActive(linkFor[entry.target.id] || entry.target.id);
                });
            },
            { rootMargin: '-45% 0px -50% 0px' }
        );
        sectionIds.forEach((id) => {
            const el = document.getElementById(id);
            if (el) observer.observe(el);
        });
        return () => observer.disconnect();
    }, [isHomePage]);

    if (isResumePage) return null;

    const handleClick = (e, link) => {
        if (!link.isPage && isHomePage && link.scrollId) {
            e.preventDefault();
            const element = document.getElementById(link.scrollId);
            if (element) {
                element.scrollIntoView({ behavior: 'smooth' });
            }
        }
    };

    const renderLink = (link) => {
        const isActive = !link.isPage && active === link.scrollId;
        return (
            <li
                key={link.name}
                onMouseEnter={() => setHoveredLink(link.name)}
                onMouseLeave={() => setHoveredLink(null)}
                className={cn('relative', link.hideOnMobile && 'hidden sm:block')}
            >
                <Link
                    to={link.href}
                    onClick={(e) => handleClick(e, link)}
                    aria-current={isActive ? 'location' : undefined}
                    className={cn(
                        "relative z-10 block px-2 sm:px-3 md:px-4 py-1.5 md:py-2 text-[11px] sm:text-xs md:text-sm font-medium transition-colors duration-300 rounded-full whitespace-nowrap",
                        hoveredLink === link.name || isActive ? "text-white" : "text-neutral-400"
                    )}
                >
                    {link.name}
                </Link>
                {hoveredLink === link.name && (
                    <motion.div
                        layoutId="navbar-highlight"
                        className="absolute inset-0 z-0 bg-neutral-800/80 rounded-full"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                    />
                )}
                {isActive && (
                    <motion.span
                        layoutId="navbar-active"
                        className="absolute left-1/2 -translate-x-1/2 -bottom-0.5 h-[3px] w-4 rounded-full bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)]"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                )}
            </li>
        );
    };

    return (
        <motion.div
            initial={{ y: -100, opacity: 0 }}
            animate={{ y: hidden ? -120 : 0, opacity: 1 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="fixed top-0 left-0 right-0 z-[100] flex justify-center pt-4 sm:pt-6 px-2 sm:px-4 pointer-events-none"
        >
            <nav className="pointer-events-auto relative bg-black/60 backdrop-blur-xl border border-white/5 rounded-2xl md:rounded-full px-2 sm:px-4 md:px-6 py-2 shadow-[0_20px_50px_rgba(0,0,0,0.5)] flex items-center gap-0.5 sm:gap-2 max-w-full">

                {/* Left Links */}
                <ul className="flex items-center gap-0.5 sm:gap-1">
                    {navLinks.slice(0, 3).map(renderLink)}
                </ul>

                {/* Center Brand */}
                <Link
                    to="/"
                    onClick={(e) => handleClick(e, navLinks[0])}
                    className="flex items-center mx-1 sm:mx-2 md:mx-4 gap-2 sm:gap-3 bg-neutral-900/50 px-2 sm:px-4 py-1.5 rounded-full border border-white/5 hover:border-white/10 transition-colors group shrink-0"
                >
                    <motion.img
                        whileHover={{ rotate: 180 }}
                        transition={{ type: "spring", stiffness: 200, damping: 12 }}
                        src="/logo.svg"
                        alt="Logo"
                        className="w-5 h-5 sm:w-6 sm:h-6"
                    />
                    <span className="hidden lg:block text-xs md:text-sm font-bold tracking-[0.2em] text-white">PRANJAL</span>
                </Link>

                {/* Right Links */}
                <ul className="flex items-center gap-0.5 sm:gap-1">
                    {navLinks.slice(3).map(renderLink)}
                </ul>

            </nav>
        </motion.div>
    );
};

export default Navbar;
