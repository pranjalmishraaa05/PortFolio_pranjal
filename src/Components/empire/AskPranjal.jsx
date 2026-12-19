import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Send, X, Info } from 'lucide-react';
import { FAQ_SUGGESTIONS, answer, CONTACT } from './data';
import { progress } from './progress';

const FALLBACK = `That isn't in Pranjal's CV or portfolio, so I won't guess. Try asking about his work, brands, skills, education or ventures — or email him at ${CONTACT.email}.`;

const AskPranjal = ({ onClose }) => {
    const [msgs, setMsgs] = useState([
        { from: 'bot', text: "Hi! I'm a local FAQ assistant. I answer only from Pranjal's CV and this portfolio. What would you like to know?" },
    ]);
    const [q, setQ] = useState('');
    const [typing, setTyping] = useState(false);
    const listRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        inputRef.current?.focus();
        const onKey = (e) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    useEffect(() => {
        listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' });
    }, [msgs, typing]);

    const ask = (text) => {
        const t = text.trim();
        if (!t || typing) return;
        setMsgs((m) => [...m, { from: 'you', text: t }]);
        setQ('');
        setTyping(true);
        progress.unlock('ask');
        setTimeout(() => {
            setMsgs((m) => [...m, { from: 'bot', text: answer(t) || FALLBACK }]);
            setTyping(false);
        }, 450);
    };

    return (
        <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Ask Pranjal — local FAQ assistant"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[212] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-6"
            onClick={(e) => e.target === e.currentTarget && onClose()}
        >
            <motion.div
                initial={{ y: 40, opacity: 0, scale: 0.97 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                exit={{ y: 40, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 26 }}
                className="w-full sm:max-w-lg h-[85vh] sm:h-[640px] flex flex-col rounded-t-3xl sm:rounded-3xl bg-neutral-950 border border-white/10 shadow-2xl overflow-hidden"
            >
                <header className="px-5 pt-5 pb-3 border-b border-white/10">
                    <div className="flex items-center justify-between">
                        <h2 className="text-lg font-bold">Ask Pranjal</h2>
                        <button onClick={onClose} aria-label="Close" className="w-8 h-8 rounded-full hover:bg-white/10 flex items-center justify-center"><X className="w-4 h-4" /></button>
                    </div>
                    <p className="mt-1 text-[11px] text-amber-200/90 flex items-start gap-1.5">
                        <Info className="w-3.5 h-3.5 shrink-0 mt-px" />
                        Local FAQ assistant — not an AI. Answers come only from Pranjal's CV and portfolio; nothing is sent anywhere.
                    </p>
                </header>

                <div ref={listRef} className="flex-1 overflow-y-auto px-5 py-4 space-y-3" aria-live="polite">
                    <AnimatePresence initial={false}>
                        {msgs.map((m, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                                animate={{ opacity: 1, y: 0, scale: 1 }}
                                className={`max-w-[85%] w-fit px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${m.from === 'you' ? 'ml-auto bg-white text-black rounded-br-sm' : 'bg-neutral-900 border border-white/10 text-neutral-200 rounded-bl-sm'}`}
                            >
                                {m.text}
                            </motion.div>
                        ))}
                    </AnimatePresence>
                    {typing && (
                        <div className="flex gap-1 px-4 py-3 w-fit rounded-2xl bg-neutral-900 border border-white/10">
                            {[0, 1, 2].map((i) => (
                                <motion.span key={i} animate={{ y: [0, -4, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.12 }} className="w-1.5 h-1.5 rounded-full bg-neutral-400" />
                            ))}
                        </div>
                    )}
                </div>

                <div className="px-5 pb-2 flex gap-2 overflow-x-auto">
                    {FAQ_SUGGESTIONS.map((s) => (
                        <button key={s} onClick={() => ask(s)} className="shrink-0 text-xs px-3 py-1.5 rounded-full border border-white/15 text-neutral-300 hover:bg-white hover:text-black transition-colors">
                            {s}
                        </button>
                    ))}
                </div>
                <form
                    onSubmit={(e) => {
                        e.preventDefault();
                        ask(q);
                    }}
                    className="p-4 pt-2 flex gap-2"
                >
                    <label htmlFor="ask-input" className="sr-only">Your question</label>
                    <input
                        id="ask-input"
                        ref={inputRef}
                        value={q}
                        onChange={(e) => setQ(e.target.value)}
                        placeholder="Ask about his work, skills, brands…"
                        autoComplete="off"
                        className="flex-1 bg-neutral-900 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-white/40"
                    />
                    <button type="submit" aria-label="Send" className="w-12 rounded-xl bg-white text-black flex items-center justify-center hover:bg-amber-200 transition-colors">
                        <Send className="w-4 h-4" />
                    </button>
                </form>
            </motion.div>
        </motion.div>
    );
};

export default AskPranjal;
