import React, { Suspense, lazy, useEffect, useState } from 'react'
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, MotionConfig, motion } from 'framer-motion'
import { Volume2, VolumeX } from 'lucide-react'
import Navbar from './Components/Navbar'
import Hero from './Components/Hero'
import Myself from './Components/Myself'
import BentoGrid, { ConstellationSection } from './Components/BentoGrid'
import Timeline from './Components/Timeline'
import Testimonials from './Components/Testimonials'
import Education from './Components/Education'
import Footer from './Components/Footer'
import Resume from './Components/Resume'
import LoadingScreen from './Components/LoadingScreen'
import { ScrollProgress, CursorFollower, ParticleTrail } from './Components/ui/motion-kit'
import { sound } from './Components/emperor/sound'
import { useEasterEggs } from './Components/emperor/easterEggs'
import { progress } from './Components/empire/progress'

// Three.js pieces are code-split so they never block the page itself
const EmperorMascot = lazy(() => import('./Components/EmperorMascot'))
const CinematicIntro = lazy(() => import('./Components/CinematicIntro'))
const EmpireHUD = lazy(() => import('./Components/empire/EmpireHUD'))

const Home = () => (
  <>
    <Hero />
    <ConstellationSection />
    <Myself />
    <Testimonials />
    <Timeline />
    <BentoGrid />
    <Education />
    <Footer />
  </>
)

const AnimatedRoutes = () => {
  const location = useLocation()
  useEffect(() => sound.blip(), [location.pathname])
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, filter: 'blur(12px)', scale: 0.98 }}
        animate={{ opacity: 1, filter: 'blur(0px)', scale: 1, transitionEnd: { filter: 'none', transform: 'none' } }}
        exit={{ opacity: 0, filter: 'blur(12px)', scale: 1.02 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      >
        <Routes location={location}>
          <Route path="/" element={<><Home /><Suspense fallback={null}><EmperorMascot /><EmpireHUD /></Suspense></>} />
          <Route path="/resume" element={<Resume />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  )
}

const SoundToggle = () => {
  const [on, setOn] = useState(sound.enabled)
  useEffect(() => {
    sound.armResume()
    return sound.subscribe(setOn)
  }, [])
  return (
    <motion.button
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      onClick={() => sound.setEnabled(!on)}
      aria-label={on ? 'Mute sound' : 'Turn sound on'}
      aria-pressed={on}
      title={on ? 'Mute' : 'Sound on'}
      className="empire-launcher fixed z-[105] bottom-4 left-4 lg:bottom-auto lg:left-auto lg:top-6 lg:right-6 w-10 h-10 rounded-full bg-black/60 backdrop-blur-xl border border-white/10 hover:border-white/30 text-neutral-300 hover:text-white flex items-center justify-center"
    >
      {on ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
      {on && <span className="absolute inset-0 rounded-full border border-amber-300/40 animate-ping" />}
    </motion.button>
  )
}

const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const App = () => {
  const [loading, setLoading] = useState(true)
  const [useIntro] = useState(() => !prefersReduced() && localStorage.getItem('intro-seen') !== '1')
  const [takeover, setTakeover] = useState(false)
  const { royal } = useEasterEggs()

  useEffect(() => {
    const onTakeover = () => !prefersReduced() && setTakeover(true)
    window.addEventListener('emperor:takeover', onTakeover)
    return () => window.removeEventListener('emperor:takeover', onTakeover)
  }, [])

  const endIntro = () => {
    localStorage.setItem('intro-seen', '1')
    setTimeout(() => progress.unlock('intro'), 1800)
    setLoading(false)
  }

  return (
    <MotionConfig reducedMotion="user">
      <Router>
        <div className='min-h-screen bg-black text-white font-sans selection:bg-purple-500/30 overflow-x-clip'>
          <AnimatePresence mode="wait">
            {loading && (useIntro ? (
              <motion.div key="intro" exit={{ opacity: 0, scale: 1.06, filter: 'blur(16px)' }} transition={{ duration: 0.9 }} className="fixed inset-0 z-[200]">
                <Suspense fallback={<div className="fixed inset-0 bg-black" />}>
                  <CinematicIntro onDone={endIntro} />
                </Suspense>
              </motion.div>
            ) : (
              <LoadingScreen key="loader" duration={1600} onLoadingComplete={() => setLoading(false)} />
            ))}
          </AnimatePresence>

          {/* secret Konami takeover replays the cinematic */}
          <AnimatePresence>
            {takeover && (
              <motion.div key="takeover" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, scale: 1.06, filter: 'blur(16px)' }} transition={{ duration: 0.7 }} className="fixed inset-0 z-[200]">
                <Suspense fallback={<div className="fixed inset-0 bg-black" />}>
                  <CinematicIntro onDone={() => setTakeover(false)} line="You are witnessing greatness." label="Emperor takeover" />
                </Suspense>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Emperor Mode: royal gold grade over the whole site */}
          <AnimatePresence>
            {royal && (
              <motion.div
                key="royal"
                aria-hidden
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8 }}
                className="pointer-events-none fixed inset-0 z-[95]"
              >
                <div className="absolute inset-0 bg-[#d8a94b] mix-blend-color opacity-60" />
                <div className="absolute inset-0 shadow-[inset_0_0_180px_40px_rgba(216,169,75,0.35)]" />
              </motion.div>
            )}
          </AnimatePresence>

          {!loading && (
            <>
              <ScrollProgress />
              <CursorFollower />
              <ParticleTrail gold={royal} />
              <Navbar />
              <SoundToggle />
              <AnimatedRoutes />
            </>
          )}
        </div>
      </Router>
    </MotionConfig>
  )
}

export default App
