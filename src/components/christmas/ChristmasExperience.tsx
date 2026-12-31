'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { Camera, CameraOff, Download, Gift, RotateCcw, Sparkles } from 'lucide-react'
import type { FaceLandmarker } from '@mediapipe/tasks-vision'
import { Container } from '@/components/Container'

const SurpriseDialog = dynamic(() => import('@/components/christmas/SurpriseDialog'), {
  ssr: false,
})


const characters: Array<{ id: string; name: string; emoji: string; description: string; overlay: string; placement: 'random' | 'orbit'; asset?: string }> = [
  { id: 'snowman', name: 'Snowman', emoji: '\u26C3\uFE0F', description: 'A frosty friend', overlay: '\u26C3\uFE0F', placement: 'random', asset: '/christmas/stickers/christmas1.png' },
  { id: 'gingerbread', name: 'Gingerbread', emoji: '\u{1F36A}', description: 'Fresh from the cookie tin', overlay: '\u{1F36A}', placement: 'random', asset: '/christmas/stickers/christmas2.png' },
  { id: 'wreath', name: 'Christmas Wreath', emoji: '\u{1F384}', description: 'A festive welcome for your portrait', overlay: '\u{1F384}', placement: 'random', asset: '/christmas/stickers/christmas3.png' },
  { id: 'tree', name: 'Christmas Tree', emoji: '\u{1F384}', description: 'A little evergreen sparkle', overlay: '\u{1F384}', placement: 'random', asset: '/christmas/stickers/christmas4.png' },
  { id: 'gift', name: 'Gift Box', emoji: '\u{1F381}', description: 'A present wrapped with cheer', overlay: '\u{1F381}', placement: 'random', asset: '/christmas/stickers/christmas5.png' },
  { id: 'sleigh', name: 'Reindeer Sleigh', emoji: '\u{1F6F7}', description: 'Ready for a ride through the snow', overlay: '\u{1F6F7}', placement: 'orbit', asset: '/christmas/stickers/christmas6.png' },
  { id: 'santa', name: 'Santa Claus', emoji: '\u{1F385}', description: 'A little North Pole cheer', overlay: '\u{1F385}', placement: 'random', asset: '/christmas/stickers/christmas7.png' },
  { id: 'stocking', name: 'Christmas Stocking', emoji: '\u{1F9E6}', description: 'A stocking full of surprises', overlay: '\u{1F9E6}', placement: 'random', asset: '/christmas/stickers/christmas8.png' },
  { id: 'reindeer', name: 'Reindeer', emoji: '\u{1F98C}', description: 'A bright-nosed holiday friend', overlay: '\u{1F98C}', placement: 'random', asset: '/christmas/stickers/christmas9.png' },
  { id: 'candy-cane', name: 'Candy Cane', emoji: '\u{1F36C}', description: 'A sweet peppermint treat', overlay: '\u{1F36C}', placement: 'orbit', asset: '/christmas/stickers/christmas10.png' },
  { id: 'bell', name: 'Christmas Bell', emoji: '\u{1F514}', description: 'Ring in the holiday cheer', overlay: '\u{1F514}', placement: 'orbit', asset: '/christmas/stickers/christmas11.png' },
  { id: 'fairy', name: 'Winter Fairy', emoji: '\u{1F9DA}', description: 'A sprinkle of winter magic', overlay: '\u{1F9DA}', placement: 'orbit', asset: '/christmas/stickers/fairy.svg' },
]

export function ChristmasExperience() {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const landmarkerRef = useRef<FaceLandmarker | null>(null)
  const stickerImagesRef = useRef<Record<string, HTMLImageElement>>({})
  const randomPositionsRef = useRef<Record<string, 'left' | 'right' | 'forehead'>>({})
  const loopRef = useRef<number | null>(null)
  const lastVideoTime = useRef(-1)
  const [selected, setSelected] = useState('santa')
  const selectedRef = useRef(selected)
  selectedRef.current = selected
  const [cameraState, setCameraState] = useState<'off' | 'loading' | 'ready' | 'error'>('off')
  const [cameraMessage, setCameraMessage] = useState('Your camera stays on this device.')
  const [faceFound, setFaceFound] = useState(false)
  const [showSurprise, setShowSurprise] = useState(false)

  useEffect(() => {
    for (const character of characters) {
      if (!character.asset) continue
      const image = new window.Image()
      image.src = character.asset
      stickerImagesRef.current[character.id] = image
    }
  }, [])

  const stopCamera = useCallback(() => {
    if (loopRef.current !== null) cancelAnimationFrame(loopRef.current)
    loopRef.current = null
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    landmarkerRef.current?.close()
    landmarkerRef.current = null
    const video = videoRef.current
    if (video) video.srcObject = null
    const canvas = canvasRef.current
    if (canvas) canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height)
    setFaceFound(false)
    setCameraState('off')
  }, [])

  const startCamera = async () => {
    const availablePositions = ['left', 'right', 'forehead'] as const
    randomPositionsRef.current = Object.fromEntries(
      characters.filter((character) => character.placement === 'random').map((character) => [
        character.id, availablePositions[Math.floor(Math.random() * availablePositions.length)],
      ]),
    )
    setCameraState('loading')
    setCameraMessage('Waking up the camera and loading face tracking…')
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error('Camera access needs a supported browser and a secure connection (HTTPS or localhost).')
      const stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } } })
      streamRef.current = stream
      const video = videoRef.current
      if (!video) throw new Error('The camera preview could not be prepared.')
      video.srcObject = stream
      await video.play()
      const { FaceLandmarker, FilesetResolver } = await import('@mediapipe/tasks-vision')
      const vision = await FilesetResolver.forVisionTasks('/mediapipe/wasm')
      const modelAssetPath = 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task'
      try {
        landmarkerRef.current = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath, delegate: 'GPU' },
          runningMode: 'VIDEO', numFaces: 1,
        })
      } catch {
        // Some browsers or devices cannot initialize WebGL. Keep face tracking
        // available through MediaPipe's CPU delegate on those devices.
        landmarkerRef.current = await FaceLandmarker.createFromOptions(vision, {
          baseOptions: { modelAssetPath, delegate: 'CPU' },
          runningMode: 'VIDEO', numFaces: 1,
        })
      }
      setCameraState('ready')
      setCameraMessage('Face tracking runs in your browser. No camera frames are uploaded.')
      const render = () => {
        const currentVideo = videoRef.current
        const canvas = canvasRef.current
        const landmarker = landmarkerRef.current
        if (!currentVideo || !canvas || !landmarker || currentVideo.readyState < 2) {
          loopRef.current = requestAnimationFrame(render)
          return
        }
        if (canvas.width !== currentVideo.videoWidth || canvas.height !== currentVideo.videoHeight) {
          canvas.width = currentVideo.videoWidth
          canvas.height = currentVideo.videoHeight
        }
        if (currentVideo.currentTime !== lastVideoTime.current) {
          lastVideoTime.current = currentVideo.currentTime
          const result = landmarker.detectForVideo(currentVideo, performance.now())
          const points = result.faceLandmarks?.[0]
          const context = canvas.getContext('2d')
          context?.clearRect(0, 0, canvas.width, canvas.height)
          if (points && context) {
            setFaceFound(true)
            const left = points[234]
            const right = points[454]
            const forehead = points[10]
            const width = Math.abs(right.x - left.x) * canvas.width
            const centerX = ((left.x + right.x) / 2) * canvas.width
            const centerY = forehead.y * canvas.height - width * 0.17
            const faceAngle = Math.atan2((right.y - left.y) * canvas.height, (right.x - left.x) * canvas.width)
            const character = characters.find((item) => item.id === selectedRef.current)
            const stickerImage = character ? stickerImagesRef.current[character.id] : undefined
            const placement = character?.placement === 'random'
              ? randomPositionsRef.current[character.id] ?? 'forehead'
              : character?.placement ?? 'forehead'
            const faceCenterY = forehead.y * canvas.height + width * 0.18
            let stickerX = 0
            let stickerY = -width * 0.4
            if (placement === 'left') {
              stickerX = -width * 0.57
              stickerY = -width * 0.08
            } else if (placement === 'right') {
              stickerX = width * 0.57
              stickerY = -width * 0.08
            } else if (placement === 'orbit') {
              const orbitPhase = character?.id === 'sleigh' ? 0 : character?.id === 'candy-cane' ? Math.PI / 2 : character?.id === 'bell' ? Math.PI : Math.PI * 1.5
              const orbitAngle = performance.now() / 850 + orbitPhase
              stickerX = Math.cos(orbitAngle) * width * 0.62
              stickerY = -width * 0.32 + Math.sin(orbitAngle) * width * 0.24
            }
            context.save()
            context.translate(centerX, faceCenterY)
            context.rotate(faceAngle)
            context.translate(stickerX, stickerY)
            context.shadowColor = 'rgba(255, 215, 106, .8)'
            context.shadowBlur = width * 0.12
            if (stickerImage?.complete && stickerImage.naturalWidth > 0) {
              const stickerWidth = width * (placement === 'orbit' ? 0.42 : placement === 'forehead' ? 0.62 : 0.38)
              const stickerHeight = stickerWidth * stickerImage.naturalHeight / stickerImage.naturalWidth
              context.drawImage(stickerImage, -stickerWidth / 2, -stickerHeight / 2, stickerWidth, stickerHeight)
            } else {
              context.font = `${Math.max(42, width * (placement === 'orbit' ? 0.38 : 0.5))}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`
              context.textAlign = 'center'
              context.textBaseline = 'middle'
              context.fillText(character?.overlay ?? '\u{1F385}', 0, 0)
            }
            context.restore()
          } else setFaceFound(false)
        }
        loopRef.current = requestAnimationFrame(render)
      }
      render()
    } catch (error) {
      stopCamera()
      const message = error instanceof Error
        ? error.message
        : error instanceof Event
          ? 'Face tracking assets could not load. Check your connection and try again.'
          : 'Camera or face tracking could not start. Check camera permission and try again.'
      setCameraMessage(message)
      setCameraState('error')
    }
  }

  useEffect(() => () => {
    if (loopRef.current !== null) cancelAnimationFrame(loopRef.current)
    streamRef.current?.getTracks().forEach((track) => track.stop())
    landmarkerRef.current?.close()
  }, [])

  const capturePhoto = () => {
    const video = videoRef.current
    const overlay = canvasRef.current
    if (!video || !overlay || !video.videoWidth) return
    const output = document.createElement('canvas')
    output.width = video.videoWidth
    output.height = video.videoHeight
    const context = output.getContext('2d')
    if (!context) return
    context.translate(output.width, 0)
    context.scale(-1, 1)
    context.drawImage(video, 0, 0, output.width, output.height)
    context.setTransform(1, 0, 0, 1, 0, 0)
    context.translate(output.width, 0)
    context.scale(-1, 1)
    context.drawImage(overlay, 0, 0)
    output.toBlob((blob) => {
      if (!blob) return
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'christmas-magic.png'
      link.click()
      URL.revokeObjectURL(url)
    }, 'image/png')
  }


  const selectedCharacter = characters.find((character) => character.id === selected) ?? characters[0]

  return (
     <Container className="mt-16 sm:mt-32">
      <main className="min-h-screen overflow-hidden">
        <div
          className="pointer-events-none fixed inset-0 opacity-30"
          aria-hidden="true"
        />
        <div className="relative mx-auto max-w-6xl px-5 py-10 sm:px-8 sm:py-16">
          <header className="mb-12 text-center">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#e9c66c]/30 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[.22em] text-[#f1d483]">
              <Sparkles size={14} /> A festive little side quest
            </div>
            <h1 className="mx-auto max-w-3xl text-4xl font-semibold leading-tight tracking-tight sm:text-6xl">
              A Little Christmas <span className="text-[#efc96d]">Magic</span> Is
              Waiting for You!
            </h1>
            <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-[#d2dfd4] sm:text-base">
              Try on a holiday look, capture a keepsake, and unwrap a surprise
              made just for you.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <a
                href="#camera"
                className="rounded-full bg-[#bb3d35] px-6 py-3 text-sm font-semibold shadow-lg shadow-black/20 transition hover:bg-[#d34c43]"
              >
                Try Christmas Camera{' '}
                <Camera className="ml-2 inline" size={16} />
              </a>
              <button
                type="button"
                onClick={() => setShowSurprise(true)}
                className="rounded-full border border-[#e9c66c]/40 bg-[#e9c66c]/10 px-6 py-3 text-sm font-semibold text-[#f6d985] transition hover:bg-[#e9c66c]/20"
              >
                Open Your Surprise <Gift className="ml-2 inline" size={16} />
              </button>
            </div>
          </header>

          <SurpriseDialog
            isOpen={showSurprise}
            onClose={() => setShowSurprise(false)}
          />

          <section
            id="camera"
            className="grid scroll-mt-8 gap-6 lg:grid-cols-[1.35fr_.65fr]"
          >
            <div className="overflow-hidden rounded-[2rem] border border-white/10 bg-[#061d18] shadow-2xl shadow-black/25">
              <div className="flex items-center justify-between px-5 py-4 sm:px-7">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#e9c66c]">
                    Christmas camera
                  </p>
                  <p className="mt-1 text-sm text-white/60">{cameraMessage}</p>
                </div>
                <span className="rounded-full bg-white/5 px-3 py-1.5 text-xs text-white/70">
                  {cameraState === 'ready'
                    ? faceFound
                      ? 'Face found'
                      : 'Looking for a face…'
                    : 'Private by design'}
                </span>
              </div>
              <div className="relative mx-3 aspect-[4/3] overflow-hidden rounded-[1.5rem] bg-[radial-gradient(ellipse_at_50%_45%,#285345,#102f27_55%,#0b211b)] sm:mx-5">
                <div
                  className="absolute inset-0 flex flex-col items-center justify-center text-center"
                  aria-hidden="true"
                >
                  <span className="text-6xl opacity-80">❄️</span>
                  <p className="mt-3 text-sm text-white/55">
                    {cameraState === 'loading'
                      ? 'Getting the magic ready…'
                      : cameraState === 'error'
                        ? 'Camera could not start'
                        : 'Your festive portrait will appear here'}
                  </p>
                </div>
                <video
                  ref={videoRef}
                  className={`absolute inset-0 h-full w-full scale-x-[-1] object-cover ${
                    cameraState === 'ready' ? 'block' : 'hidden'
                  }`}
                  playsInline
                  muted
                  aria-label="Live mirrored camera preview"
                />
                <canvas
                  ref={canvasRef}
                  className={`pointer-events-none absolute inset-0 h-full w-full scale-x-[-1] object-cover ${
                    cameraState === 'ready' ? 'block' : 'hidden'
                  }`}
                />
                <div className="absolute bottom-4 left-4 rounded-full border border-white/10 bg-black/35 px-3 py-1.5 text-xs backdrop-blur">
                  Sticker:{' '}
                  {characters.find((c) => c.id === selected)?.name}
                </div>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-5 sm:px-7">
                {cameraState === 'ready' ? (
                  <>
                    <button
                      onClick={stopCamera}
                      className="inline-flex items-center gap-2 rounded-full border border-white/15 px-4 py-2.5 text-sm hover:bg-white/5"
                    >
                      <CameraOff size={16} /> Stop camera
                    </button>
                    <button
                      onClick={capturePhoto}
                      className="inline-flex items-center gap-2 rounded-full bg-[#e9c66c] px-5 py-2.5 text-sm font-semibold text-[#14251d] hover:bg-[#f3d985]"
                      disabled={!faceFound}
                    >
                      <Download size={16} /> Capture &amp; download
                    </button>
                  </>
                ) : (
                  <button
                    onClick={startCamera}
                    disabled={cameraState === 'loading'}
                    className="inline-flex items-center gap-2 rounded-full bg-[#e9c66c] px-5 py-2.5 text-sm font-semibold text-[#14251d] disabled:opacity-60"
                  >
                    {cameraState === 'error' ? (
                      <RotateCcw size={16} />
                    ) : (
                      <Camera size={16} />
                    )}
                    {cameraState === 'loading'
                      ? 'Starting camera…'
                      : cameraState === 'error'
                        ? 'Try again'
                        : 'Enable camera'}
                  </button>
                )}
                <span className="text-xs text-white/45">
                  Camera permission is only requested when you press Enable.
                </span>
              </div>
            </div>
            <aside className="rounded-[2rem] border border-white/10 bg-[#12392d] p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[.2em] text-[#e9c66c]">
                    Your stickers
                  </p>
                  <h2 className="mt-1 text-xl font-semibold">
                    Pick a character
                  </h2>
                </div>
                <span className="text-sm text-white/60">
                  {characters.length} characters
                </span>
              </div>
              <p className="my-4 text-xs text-white/55">
                All characters are ready to use in your camera.
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                {characters.map((character) => (
                  <button
                    key={character.id}
                    onClick={() => setSelected(character.id)}
                    aria-pressed={selected === character.id}
                    className={`relative min-h-[100px] rounded-2xl border p-3 text-left transition ${
                      selected === character.id
                        ? 'border-[#e9c66c] bg-[#e9c66c]/15'
                        : 'border-white/10 bg-white/[.035] hover:bg-white/10'
                    }`}
                  >
                    <span className="text-2xl">{character.emoji}</span>
                    <span className="mt-2 block text-xs font-semibold">
                      {character.name}
                    </span>
                    <span className="mt-0.5 block text-[10px] text-white/55">
                      {character.description}
                    </span>
                  </button>
                ))}
              </div>
            </aside>
          </section>

          <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-xs text-white/45">
            <span>Made with a little holiday magic ✨</span>
            <Link href="/" className="hover:text-white/80">
              Back to portfolio
            </Link>
          </footer>
        </div>
      </main>
    </Container>
  )
}
