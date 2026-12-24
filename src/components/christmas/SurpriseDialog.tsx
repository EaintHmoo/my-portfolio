'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Sparkles, Star, X } from 'lucide-react'

const christmasWishes = [
  { wish: '🎄 May your Christmas be filled with love, laughter, and endless happiness!', image: 'https://images.unsplash.com/photo-1512389142860-9c449e58a543?w=800' },
  { wish: '🎅 Wishing you a magical Christmas and a wonderful New Year!', image: 'https://images.unsplash.com/photo-1513297887119-d46091b24bfa?w=800' },
  { wish: '❄️ May your days be merry, bright, and full of beautiful memories!', image: 'https://images.unsplash.com/photo-1482517967863-00e15c9b44be?w=800' },
  { wish: '🎁 May all your little wishes come true this Christmas!', image: 'https://images.unsplash.com/photo-1512909006721-3d6018887383?w=800' },
  { wish: '❤️ Sending you warm hugs, sweet moments, and lots of Christmas love!', image: 'https://images.unsplash.com/photo-1543589077-47d81606c1bf?w=800' },
  { wish: '🌟 May your heart shine brighter than the Christmas lights!', image: 'https://images.unsplash.com/photo-1544273677-c433136021d4?w=800' },
  { wish: '⛄ Keep smiling, keep dreaming, and enjoy every magical moment!', image: 'https://images.unsplash.com/photo-1517299321609-52687d1bc55a?w=800' },
  { wish: '🦌 May Santa bring you everything your heart desires!', image: 'https://images.unsplash.com/photo-1512389098783-66b81f86e199?w=800' },
  { wish: '✨ Wishing you peace, joy, and countless reasons to smile!', image: 'https://images.unsplash.com/photo-1511268559489-34b624fbfcf5?w=800' },
  { wish: '🎄 Christmas is more magical when shared with wonderful people like you!', image: 'https://images.unsplash.com/photo-1545608444-f045a6db6133?w=800' },
  { wish: '💞 May your home be filled with warmth and your heart with happiness!', image: 'https://images.unsplash.com/photo-1513278974582-3e1b4a4fa21d?w=800' },
  { wish: '🌈 Believe in magic, spread kindness, and make beautiful memories!', image: 'https://images.unsplash.com/photo-1512389142860-9c449e58a543?w=800' },
  { wish: "🎉 Here's to a joyful Christmas and an amazing year ahead!", image: 'https://images.unsplash.com/photo-1513151233558-d860c5398176?w=800' },
  { wish: '🧸 Sending you a little Christmas magic and a whole lot of happiness!', image: 'https://images.unsplash.com/photo-1513673155057-dc6d4e8c6a2c?w=800' },
  { wish: '🎅 Ho Ho Ho! May your Christmas be as sweet and wonderful as you are!', image: 'https://images.unsplash.com/photo-1545048702-79362596cdc9?w=800' },
]

const CONFETTI = ['✨', '🎄', '⭐', '❄️', '🎁', '🔔']

type SurpriseDialogProps = {
  isOpen: boolean
  onClose: () => void
}

function CelebrationBurst({ burstKey }: { burstKey: number }) {
  const particles = Array.from({ length: 26 }, (_, i) => {
    const angle = (i / 26) * Math.PI * 2 + ((i * 13) % 7) / 10
    return {
      emoji: CONFETTI[i % CONFETTI.length],
      x: Math.cos(angle) * (100 + ((i * 47) % 110)),
      y: Math.sin(angle) * (80 + ((i * 31) % 90)) - 70,
      rotate: ((i * 53) % 360) - 180,
      delay: ((i * 17) % 12) / 100,
      size: 14 + ((i * 7) % 12),
    }
  })

  return (
    <div
      key={burstKey}
      className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center overflow-hidden"
      aria-hidden="true"
    >
      {particles.map((particle, index) => (
        <motion.span
          key={index}
          className="absolute"
          style={{ fontSize: particle.size }}
          initial={{ x: 0, y: 0, opacity: 1, scale: 0.6, rotate: 0 }}
          animate={{
            x: particle.x,
            y: particle.y,
            opacity: 0,
            scale: 1.1,
            rotate: particle.rotate,
          }}
          transition={{ duration: 1.3, delay: particle.delay, ease: 'easeOut' }}
        >
          {particle.emoji}
        </motion.span>
      ))}
    </div>
  )
}

export default function SurpriseDialog({ isOpen, onClose }: SurpriseDialogProps) {
  const [postcard, setPostcard] = useState<(typeof christmasWishes)[number] | null>(null)
  const [isOpening, setIsOpening] = useState(false)
  const [bookOpen, setBookOpen] = useState(false)
  const [burstKey, setBurstKey] = useState(0)
  const closeButtonRef = useRef<HTMLButtonElement>(null)
  const timersRef = useRef<number[]>([])
  const reducedMotion = useReducedMotion()

  const clearTimers = () => {
    timersRef.current.forEach((timer) => window.clearTimeout(timer))
    timersRef.current = []
  }

  useEffect(() => {
    if (!isOpen) return

    setPostcard(null)
    setBookOpen(false)
    setIsOpening(false)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    closeButtonRef.current?.focus()
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', closeOnEscape)

    return () => {
      clearTimers()
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', closeOnEscape)
    }
  }, [isOpen, onClose])

  const openBook = () => {
    if (isOpening) return
    setPostcard(null)
    setIsOpening(true)
    clearTimers()

    const wasOpen = bookOpen
    const closeDelay = wasOpen && !reducedMotion ? 380 : 0
    setBookOpen(false)

    timersRef.current.push(
      window.setTimeout(() => {
        setBookOpen(true)
        timersRef.current.push(
          window.setTimeout(() => {
            setPostcard(
              christmasWishes[Math.floor(Math.random() * christmasWishes.length)]
            )
            setBurstKey((key) => key + 1)
            setIsOpening(false)
          }, reducedMotion ? 50 : 900)
        )
      }, closeDelay)
    )
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#03150fcc] p-4 backdrop-blur-sm sm:p-8"
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
        >
          <motion.section
            role="dialog"
            aria-modal="true"
            aria-labelledby="surprise-title"
            initial={reducedMotion ? false : { opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
            className="relative my-auto w-full max-w-3xl rounded-[2rem] border border-[#e9c66c]/25 bg-[#0b3025] p-5 text-[#fff9e9] shadow-2xl shadow-black/40 sm:p-8"
          >
            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label="Close surprise dialog"
              className="absolute right-4 top-4 z-30 rounded-full border border-white/10 p-2 text-white/70 transition hover:bg-white/10 hover:text-white"
            >
              <X size={20} />
            </button>

            <div className="pr-10">
              <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[.2em] text-[#f2d681]">
                <Star size={14} /> Mystery gift
              </p>
              <h2
                id="surprise-title"
                className="mt-2 text-2xl font-semibold sm:text-3xl"
              >
                A little book, a lovely wish.
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-white/70">
                Open the magic book to reveal a random Christmas postcard with a
                festive picture and a little wish.
              </p>
            </div>

            <div className="relative mt-6">
              {postcard && !reducedMotion && (
                <CelebrationBurst burstKey={burstKey} />
              )}

              <motion.button
                type="button"
                onClick={openBook}
                disabled={isOpening}
                aria-label={
                  isOpening
                    ? 'Opening the book'
                    : bookOpen
                      ? 'Open another wish in the book'
                      : 'Open the magic book'
                }
                animate={
                  isOpening && !reducedMotion
                    ? { rotate: [0, -3, 3, -2, 2, 0] }
                    : { rotate: 0 }
                }
                transition={{ duration: 0.6 }}
                className="mx-auto block cursor-pointer disabled:cursor-default"
                style={{ perspective: 1400 }}
              >
                <div className="relative h-40 w-64 sm:h-44 sm:w-72">
                  {/* book body with pages */}
                  <div
                    className={`absolute inset-0 overflow-hidden rounded-r-2xl rounded-l-lg border border-[#e9c66c]/40 shadow-xl transition-opacity duration-300 ${bookOpen ? 'opacity-100' : 'opacity-0'}`}
                  >
                    <div className="grid h-full grid-cols-2 bg-[#f7efe0]">
                      <div className="border-r-2 border-[#d9c9a8] bg-[#fdf8ee] p-3">
                        <div className="space-y-2 opacity-40">
                          {[...Array(6)].map((_, index) => (
                            <div
                              key={index}
                              className="h-1.5 rounded-full bg-[#c9b78e]"
                              style={{ width: `${85 - (index % 3) * 18}%` }}
                            />
                          ))}
                        </div>
                      </div>
                      <div className="bg-[#f4ecd9] p-3">
                        <div className="space-y-2 opacity-40">
                          {[...Array(6)].map((_, index) => (
                            <div
                              key={index}
                              className="h-1.5 rounded-full bg-[#c9b78e]"
                              style={{ width: `${80 - (index % 4) * 14}%` }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="absolute inset-y-0 left-1/2 w-3 -translate-x-1/2 bg-gradient-to-r from-[#d9c9a8]/0 via-[#b8a67c]/60 to-[#d9c9a8]/0" />
                  </div>

                  {/* closed book base (visible while closed) */}
                  <div
                    className={`absolute inset-0 rounded-r-2xl rounded-l-lg bg-[#7a221c] shadow-xl transition-opacity duration-300 ${bookOpen ? 'opacity-0' : 'opacity-100'}`}
                  />

                  {/* front cover, swings open to the left */}
                  <motion.div
                    className="absolute inset-0 origin-left rounded-r-2xl rounded-l-lg border-2 border-[#e9c66c]/60 bg-[#bb3d35] shadow-2xl"
                    style={{
                      transformStyle: 'preserve-3d',
                      backfaceVisibility: 'hidden',
                    }}
                    initial={false}
                    animate={{
                      rotateY:
                        bookOpen && !reducedMotion
                          ? -160
                          : bookOpen && reducedMotion
                            ? -160
                            : 0,
                    }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.85,
                      ease: 'easeInOut',
                    }}
                  >
                    <div className="absolute inset-3 rounded-xl border border-[#e9c66c]/50" />
                    <div className="flex h-full flex-col items-center justify-center gap-2">
                      <Sparkles size={28} className="text-[#f2d681]" />
                      <span className="text-sm font-bold uppercase tracking-[.2em] text-[#f6d985]">
                        Christmas
                      </span>
                      <span className="text-xs uppercase tracking-[.3em] text-[#f6d985]/70">
                        Wishes
                      </span>
                    </div>
                  </motion.div>
                </div>
              </motion.button>

              <p
                className="mt-3 text-center text-xs font-semibold uppercase tracking-[.2em] text-[#f2d681]"
                aria-live="polite"
              >
                {isOpening
                  ? 'Opening the book…'
                  : bookOpen
                    ? 'Open another'
                    : 'Tap the book to open'}
              </p>
            </div>

            {postcard && (
              <motion.article
                initial={
                  reducedMotion
                    ? false
                    : { opacity: 0, y: 60, scale: 0.7, rotate: -3 }
                }
                animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 180, damping: 18 }}
                className="mt-6 grid overflow-hidden rounded-3xl border border-[#e9c66c]/30 bg-[#12392d] shadow-xl sm:grid-cols-[.9fr_1.1fr]"
                aria-live="polite"
              >
                <Image
                  src={postcard.image}
                  alt="A festive Christmas scene"
                  width={800}
                  height={600}
                  className="h-48 w-full object-cover sm:h-full sm:min-h-60"
                />
                <div className="flex flex-col justify-center p-5 sm:p-7">
                  <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#e9c66c]">
                    A postcard wish for you
                  </p>
                  <p className="mt-3 text-lg font-medium leading-relaxed text-[#fff9e9] sm:text-xl">
                    {postcard.wish}
                  </p>
                  <p className="mt-4 text-sm text-white/55">
                    With a little Christmas magic
                  </p>
                </div>
              </motion.article>
            )}
          </motion.section>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
