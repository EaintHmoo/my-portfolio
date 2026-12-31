'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { Camera, CameraOff, Download, Gift, MoonStar, RotateCcw, Sparkles } from 'lucide-react'
import { Container } from '@/components/Container'
import { newYearWishes } from './newYearWishes'

const target = Date.UTC(2027, 0, 1) - 6.5 * 60 * 60 * 1000
const stickers = [
  { name: '2027 glasses', emoji: '🥳' },
  { name: 'Golden crown', emoji: '👑' },
  { name: 'Party hat', emoji: '🎉' },
  { name: 'Lucky star', emoji: '✨' },
]

function Countdown() {
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => {
    const update = () => setNow(Date.now())
    update()
    const timer = window.setInterval(update, 1000)
    return () => window.clearInterval(timer)
  }, [])

  const remaining = now === null ? null : Math.max(0, target - now)
  const parts = remaining === null ? null : [
    Math.floor(remaining / 86400000),
    Math.floor((remaining % 86400000) / 3600000),
    Math.floor((remaining % 3600000) / 60000),
    Math.floor((remaining % 60000) / 1000),
  ]
  const labels = ['Days', 'Hours', 'Minutes', 'Seconds']

  return (
    <section id="countdown" className="scroll-mt-24 rounded-[2rem] border border-amber-200/15 bg-white/[.04] p-6 sm:p-9">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[.22em] text-amber-200">The moment we turn the page</p>
          <h2 className="mt-2 text-2xl font-semibold sm:text-3xl">New year, new possibilities.</h2>
        </div>
        <p className="text-sm text-white/55">Countdown to midnight · Asia/Yangon</p>
      </div>
      {remaining === 0 ? (
        <p className="mt-8 rounded-2xl bg-amber-200/10 p-6 text-center text-2xl font-semibold text-amber-100" aria-live="polite">Happy New Year 2027! 🎆</p>
      ) : (
        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {labels.map((label, index) => <div key={label} className="rounded-2xl border border-white/10 bg-black/15 p-4 text-center">
            <p className="text-3xl font-semibold tabular-nums text-amber-100 sm:text-4xl">{parts?.[index] ?? '—'}</p>
            <p className="mt-1 text-xs uppercase tracking-widest text-white/50">{label}</p>
          </div>)}
        </div>
      )}
    </section>
  )
}

function CameraCard() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const [active, setActive] = useState(false)
  const [error, setError] = useState('')
  const [sticker, setSticker] = useState(stickers[0])
  const [capturing, setCapturing] = useState(false)

  const stop = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    if (videoRef.current) videoRef.current.srcObject = null
    setActive(false)
  }
  useEffect(() => () => streamRef.current?.getTracks().forEach((track) => track.stop()), [])
  const start = async () => {
    setError('')
    setCapturing(true)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user' } })
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
        setActive(true)
      } else {
        stream.getTracks().forEach((track) => track.stop())
      }
    } catch (cause) {
      setError(cause instanceof Error && cause.name === 'NotAllowedError' ? 'Camera permission was blocked. Allow access in your browser settings and try again.' : 'Could not start the camera. Check that a camera is available and try again.')
    } finally { setCapturing(false) }
  }
  const capture = () => {
    const video = videoRef.current
    if (!video?.videoWidth) return
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    ctx.translate(canvas.width, 0); ctx.scale(-1, 1)
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    ctx.font = `${Math.max(48, canvas.width * 0.15)}px sans-serif`
    ctx.textAlign = 'center'
    ctx.fillText(sticker.emoji, canvas.width / 2, canvas.height * 0.25)
    const link = document.createElement('a')
    link.download = 'new-year-2027.png'
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  return <section id="camera" className="scroll-mt-24 rounded-[2rem] border border-white/10 bg-white/[.04] p-5 sm:p-7">
    <div className="mb-5"><p className="text-xs font-semibold uppercase tracking-[.22em] text-amber-200">Capture a moment</p><h2 className="mt-2 text-2xl font-semibold">New Year camera</h2><p className="mt-2 text-sm text-white/55">Your camera stays on this device. Permission is requested only when you start it.</p></div>
    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[radial-gradient(ellipse_at_50%_45%,#43366e,#17152f_72%)]">
      <video ref={videoRef} className={`absolute inset-0 h-full w-full scale-x-[-1] object-cover ${active ? '' : 'hidden'}`} playsInline muted aria-label="Mirrored camera preview" />
      {!active && <div className="absolute inset-0 grid place-content-center text-center"><span className="text-5xl">🎆</span><p className="mt-3 text-sm text-white/60">Your 2027 portrait will appear here</p></div>}
      {active && <span className="pointer-events-none absolute left-1/2 top-[16%] -translate-x-1/2 text-6xl drop-shadow-lg" aria-hidden="true">{sticker.emoji}</span>}
      <span className="absolute bottom-3 left-3 rounded-full bg-black/50 px-3 py-1 text-xs">{sticker.name}</span>
    </div>
    <div className="mt-4 flex flex-wrap gap-2" aria-label="Choose a camera sticker">{stickers.map((item) => <button key={item.name} type="button" onClick={() => setSticker(item)} aria-pressed={sticker.name === item.name} className={`rounded-full border px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-200 ${sticker.name === item.name ? 'border-amber-200 bg-amber-200/15' : 'border-white/15 hover:bg-white/10'}`}>{item.emoji} {item.name}</button>)}</div>
    {error && <p role="alert" className="mt-3 text-sm text-rose-200">{error}</p>}
    <div className="mt-4 flex flex-wrap gap-3">{active ? <><button type="button" onClick={stop} className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-sm"><CameraOff size={16}/>Stop camera</button><button type="button" onClick={capture} className="inline-flex items-center gap-2 rounded-full bg-amber-200 px-4 py-2.5 text-sm font-semibold text-slate-950"><Download size={16}/>Capture photo</button></> : <button type="button" onClick={start} disabled={capturing} className="inline-flex items-center gap-2 rounded-full bg-amber-200 px-4 py-2.5 text-sm font-semibold text-slate-950 disabled:opacity-60">{capturing ? <RotateCcw size={16}/> : <Camera size={16}/>} {capturing ? 'Starting…' : 'Enable camera'}</button>}</div>
  </section>
}

function SurpriseBox() {
  const [wish, setWish] = useState<string | null>(null)
  const [lastIndex, setLastIndex] = useState(-1)
  const open = () => {
    let index = Math.floor(Math.random() * newYearWishes.length)
    if (newYearWishes.length > 1 && index === lastIndex) index = (index + 1) % newYearWishes.length
    setLastIndex(index)
    setWish(newYearWishes[index])
  }
  return <section id="surprise" className="scroll-mt-24 rounded-[2rem] border border-amber-200/15 bg-gradient-to-br from-indigo-950/80 to-violet-950/50 p-6 sm:p-8">
    <p className="text-xs font-semibold uppercase tracking-[.22em] text-amber-200">A little luck for your year</p><h2 className="mt-2 text-2xl font-semibold">Open the surprise box</h2>
    <button type="button" onClick={open} className="mt-6 flex w-full flex-col items-center rounded-2xl border border-amber-200/20 bg-black/15 px-5 py-7 transition hover:bg-white/[.06] focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-200" aria-label="Open a New Year surprise box"><span className="text-6xl transition-transform duration-300 hover:scale-110">🎁</span><span className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-amber-100"><Gift size={16}/> {wish ? 'Open another surprise' : 'Open your surprise'}</span></button>
    <p className="mt-4 min-h-16 text-center text-lg leading-relaxed text-white/85" aria-live="polite">{wish ?? 'A kind word or a little inspiration is waiting inside.'}</p>
  </section>
}

function WishLantern() {
  const [text, setText] = useState('')
  const [released, setReleased] = useState('')
  const release = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const wish = text.trim()
    if (!wish) return
    setReleased(wish)
    setText('')
    window.setTimeout(() => setReleased((current) => current === wish ? '' : current), 6000)
  }
  return <section id="lantern" className="scroll-mt-24 rounded-[2rem] border border-white/10 bg-white/[.04] p-6 sm:p-8">
    <div className="flex items-center gap-3"><MoonStar className="text-amber-200"/><div><p className="text-xs font-semibold uppercase tracking-[.22em] text-amber-200">A wish for the year ahead</p><h2 className="mt-1 text-2xl font-semibold">Release a wish lantern</h2></div></div>
    <form onSubmit={release} className="mt-5"><label htmlFor="wish-input" className="mb-2 block text-sm text-white/65">Write a wish for yourself (up to 120 characters)</label><div className="flex flex-col gap-3 sm:flex-row"><input id="wish-input" value={text} onChange={(event) => setText(event.target.value)} maxLength={120} required placeholder="I hope to…" className="min-w-0 flex-1 rounded-xl border border-white/15 bg-black/20 px-4 py-3 text-white placeholder:text-white/35 focus:border-amber-200 focus:outline-none"/><button type="submit" className="rounded-xl bg-amber-200 px-5 py-3 text-sm font-semibold text-slate-950">Release my wish</button></div><p className="mt-2 text-right text-xs text-white/40">{text.length}/120</p></form>
    <div className="relative mt-3 min-h-24 overflow-hidden rounded-2xl bg-gradient-to-t from-amber-200/[.07] to-transparent" aria-live="polite">{released && <div key={released} className="lantern-rise absolute inset-x-3 bottom-3 mx-auto max-w-md text-center"><span className="block text-4xl" aria-hidden="true">🏮</span><p className="mt-1 text-sm text-amber-100">“{released}”</p></div>}</div>
    <p className="text-xs text-white/40">Your wish is shown only in this browser session.</p>
  </section>
}

export function NewYearExperience() {
  return <Container className="mt-16 sm:mt-32"><main className="min-h-screen overflow-hidden rounded-[2rem] bg-[#0b0b20] text-white"><div className="relative mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-16">
    <header className="relative mb-12 overflow-hidden rounded-[2rem] border border-amber-200/15 bg-[radial-gradient(ellipse_at_50%_0%,#42316d_0%,#181533_48%,#0b0b20_100%)] px-5 py-14 text-center sm:py-20"><div className="pointer-events-none absolute inset-0 opacity-40" aria-hidden="true">✦　　✧　　　　　✦　　　✧　　✦</div><div className="relative"><p className="inline-flex items-center gap-2 rounded-full border border-amber-200/25 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[.2em] text-amber-100"><Sparkles size={14}/> A new beginning</p><p className="mt-6 bg-gradient-to-b from-white to-amber-200 bg-clip-text text-7xl font-semibold tracking-[-.08em] text-transparent sm:text-9xl">2027</p><h1 className="mt-2 text-2xl font-semibold sm:text-4xl">Welcome to a year of possibility</h1><p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-white/65 sm:text-base">Celebrate a fresh start, capture a little joy, and send a wish into the year ahead.</p><nav aria-label="New Year experiences" className="mt-8 flex flex-wrap justify-center gap-3">{[['camera','New Year camera'],['surprise','Surprise box'],['countdown','Countdown'],['lantern','Wish lantern']].map(([id,label])=><a key={id} href={`#${id}`} className="rounded-full border border-white/15 bg-black/15 px-4 py-2.5 text-sm transition hover:border-amber-200/60 hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-200">{label}</a>)}</nav></div></header>
    <div className="grid gap-5 lg:grid-cols-2"><CameraCard/><SurpriseBox/></div><div className="mt-5"><Countdown/></div><div className="mt-5"><WishLantern/></div>
    <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-xs text-white/45"><span>Wishing you a bright 2027 ✨</span><Link href="/" className="hover:text-white/80">Back to portfolio</Link></footer>
  </div></main><style jsx>{`@keyframes lantern-rise { 0% { opacity: 0; transform: translateY(70px) scale(.8) } 15% { opacity: 1 } 100% { opacity: 0; transform: translateY(-110px) scale(1) } } .lantern-rise { animation: lantern-rise 6s ease-out forwards } @media (prefers-reduced-motion: reduce) { .lantern-rise { animation: none; position: static; opacity: 1 } }`}</style></Container>
}
