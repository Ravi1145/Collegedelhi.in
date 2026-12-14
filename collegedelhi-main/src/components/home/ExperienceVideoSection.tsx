"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import Link from "next/link"
import { ChevronLeft, ChevronRight, Volume2, VolumeX, Play } from "lucide-react"

export interface ExperienceVideo {
  _id:          string
  title?:       string
  subtitle?:    string
  source:       "upload" | "youtube"
  videoUrl?:    string
  youtubeId?:   string
  thumbnailUrl?: string
  duration?:    string
}

export interface ExperienceCopy {
  eyebrow?: string
  heading?: string   // "|" starts a new line
  text?:    string
  pills?:   string[]
  cta?:     { href: string; label: string }
}

// Default pills — the promises the rest of the site already makes.
const PILLS = ["25+ Delhi NCR campuses", "Real fees & cutoffs", "Free counselling"]

/**
 * YouTube thumbnail facade.
 *
 * The IFrame API route was showing a black rectangle: with autoplay on, YouTube
 * hides its poster, and whenever the browser blocks autoplay nothing is left to
 * look at or click. So nothing loads until the viewer asks for it — we paint
 * YouTube's own thumbnail with a play button, and swap in the real embed on
 * click. There is no API, no autoplay policy and no black frame to lose to.
 */
function YouTubePlayer({ videoId, poster }: { videoId: string; poster?: string }) {
  const [playing, setPlaying] = useState(false)

  if (playing) {
    return (
      <iframe
        src={`https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0&playsinline=1&modestbranding=1`}
        title="Video"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        className="absolute inset-0 w-full h-full border-0"
      />
    )
  }

  // hqdefault, not maxresdefault: this thumbnail sits well below the fold and
  // maxresdefault measured 221 KB and 7.7 s on the live homepage, for a tile
  // that renders at a few hundred pixels. hqdefault is ~15 KB and, unlike
  // maxresdefault, exists for every upload.
  const thumb = poster || `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`

  return (
    <button
      onClick={() => setPlaying(true)}
      aria-label="Play video"
      className="absolute inset-0 w-full h-full group bg-black"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={thumb}
        alt=""
        loading="lazy"
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover"
        onError={e => { (e.currentTarget as HTMLImageElement).src = `https://img.youtube.com/vi/${videoId}/mqdefault.jpg` }}
      />
      <span className="absolute inset-0 grid place-items-center bg-black/20 group-hover:bg-black/10 transition-colors">
        <span className="w-16 h-16 rounded-full bg-red-600 grid place-items-center shadow-xl group-hover:scale-105 transition-transform">
          <Play className="w-7 h-7 text-white ml-1" fill="currentColor" />
        </span>
      </span>
    </button>
  )
}

export default function ExperienceVideoSection({ videos, copy = {} }: { videos: ExperienceVideo[]; copy?: ExperienceCopy }) {
  const heading = (copy.heading || "Inside the|CollegeDelhi|Experience.").split("|")
  const [index, setIndex] = useState(0)
  const [muted, setMuted] = useState(true)
  const videoRef = useRef<HTMLVideoElement>(null)

  const current = videos[index]
  const hasMany = videos.length > 1

  const goTo = useCallback((i: number) => {
    setIndex(((i % videos.length) + videos.length) % videos.length)
  }, [videos.length])

  // Autoplay each uploaded clip as it becomes current. Browsers only allow this
  // while muted, so an unmuted viewer gets a normal play button instead.
  useEffect(() => {
    const el = videoRef.current
    if (!el || current?.source !== "upload") return
    el.load()
    if (muted) el.play().catch(() => { /* autoplay refused — the controls still work */ })
  }, [index, muted, current?.source])

  if (videos.length === 0) return null

  return (
    <section className="relative overflow-hidden py-14 sm:py-20 bg-white">
      {/* Soft colour wash behind the player, matching the site's navy/orange */}
      <div
        aria-hidden
        className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 w-[60%] h-[80%] opacity-60 blur-3xl"
        style={{ background: "radial-gradient(circle at 70% 50%, rgba(255,107,44,0.18), rgba(30,58,95,0.12) 45%, transparent 70%)" }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 items-center">

          {/* ════════ LEFT — copy ════════ */}
          <div>
            {/* Eyebrow */}
            <div className="flex items-center gap-3 mb-5">
              <span className="h-[3px] w-8 rounded-full bg-accent" />
              <p className="text-xs sm:text-sm font-bold tracking-[0.18em] uppercase text-accent">
                {copy.eyebrow || "Pehle dekho. Samjho. Phir choose karo."}
              </p>
            </div>

            <h2 className="font-extrabold text-gray-900 leading-[1.05] tracking-tight mb-5"
              style={{ fontSize: "clamp(2rem, 4.4vw, 3.4rem)" }}>
              {heading.map((line, i) => <span key={i} className="block">{line.trim()}</span>)}
            </h2>

            <p className="text-base sm:text-lg text-gray-500 leading-relaxed max-w-lg mb-7">
              {copy.text || "Campus walkthroughs, honest placement talk and admission guidance from counsellors who do this every day — see what Delhi NCR colleges actually look like before you pick a college."}
            </p>

            {/* Pills */}
            <div className="flex flex-wrap gap-2.5 mb-8">
              {(copy.pills ?? PILLS).map(label => (
                <span key={label}
                  className="text-[11px] sm:text-xs font-bold tracking-wide uppercase text-gray-600 border border-gray-200 rounded-full px-4 py-2">
                  {label}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link href={copy.cta?.href ?? "/counselling"}
                className="inline-flex items-center gap-2 bg-accent hover:opacity-90 text-white font-bold px-7 py-3 rounded-xl transition-opacity text-sm">
                {copy.cta?.label ?? "Get Free Counselling →"}
              </Link>
              <Link href="/colleges"
                className="inline-flex items-center gap-2 border border-gray-200 text-gray-700 hover:border-accent hover:text-accent font-semibold px-7 py-3 rounded-xl transition-colors text-sm">
                Browse Colleges
              </Link>
            </div>
          </div>

          {/* ════════ RIGHT — player ════════ */}
          {/* This wrapper is the positioning context for the arrows. It is not a
              flex row, so the player keeps its full column width. */}
          <div className="relative">
            <div className="relative rounded-3xl overflow-hidden bg-gray-900 shadow-2xl ring-1 ring-black/5">
              <div className="relative aspect-video">
                {current.source === "youtube" && current.youtubeId ? (
                  <YouTubePlayer
                    key={current._id}
                    videoId={current.youtubeId}
                    poster={current.thumbnailUrl || undefined}
                  />
                ) : (
                  <video
                    ref={videoRef}
                    key={current._id}
                    src={current.videoUrl}
                    poster={current.thumbnailUrl || undefined}
                    controls
                    muted={muted}
                    playsInline
                    preload="metadata"
                    // Roll straight into the next clip so the playlist runs on its own
                    onEnded={() => hasMany && goTo(index + 1)}
                    className="absolute inset-0 w-full h-full object-cover bg-black"
                  />
                )}
              </div>

              {/* Caption bar */}
              {(current.title || current.subtitle) && (
                <div className="absolute bottom-0 inset-x-0 pointer-events-none px-4 py-3 bg-gradient-to-t from-black/80 to-transparent">
                  {current.title && (
                    <p className="text-white font-bold text-sm sm:text-base leading-tight">{current.title}</p>
                  )}
                  {current.subtitle && (
                    <p className="text-white/70 text-xs mt-0.5">{current.subtitle}</p>
                  )}
                </div>
              )}

              {/* Mute toggle — only meaningful for uploaded clips */}
              {current.source === "upload" && (
                <button
                  onClick={() => setMuted(m => !m)}
                  aria-label={muted ? "Unmute video" : "Mute video"}
                  className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center transition-colors"
                >
                  {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
              )}

            </div>

            {/* Arrows straddle the player's edge at its vertical centre — mostly
                outside the picture, without taking width away from it. The
                offsets stay inside the section's horizontal padding so nothing
                gets clipped by the section's overflow-hidden. */}
            {hasMany && (
              <>
                <button
                  onClick={() => goTo(index - 1)}
                  aria-label="Previous video"
                  className="absolute left-0 -translate-x-1/3 sm:-translate-x-1/2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full border border-gray-200 bg-white text-gray-500 shadow-md hover:border-accent hover:text-accent hover:shadow-lg flex items-center justify-center transition-all"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={() => goTo(index + 1)}
                  aria-label="Next video"
                  className="absolute right-0 translate-x-1/3 sm:translate-x-1/2 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full border border-gray-200 bg-white text-gray-500 shadow-md hover:border-accent hover:text-accent hover:shadow-lg flex items-center justify-center transition-all"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>

                <div className="mt-4 flex items-center justify-center gap-1.5">
                  {videos.map((v, i) => (
                    <button
                      key={v._id}
                      onClick={() => goTo(i)}
                      aria-label={`Go to video ${i + 1}`}
                      aria-current={i === index}
                      className={`h-1.5 rounded-full transition-all ${
                        i === index ? "w-5 bg-accent" : "w-1.5 bg-gray-300 hover:bg-gray-400"
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>

        </div>
      </div>
    </section>
  )
}
