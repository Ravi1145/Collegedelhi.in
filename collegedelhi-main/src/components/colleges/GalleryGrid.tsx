"use client"

import { useState } from "react"
import { X, ChevronLeft, ChevronRight, ImageIcon } from "lucide-react"
import type { CollegeDetails } from "@/lib/db"

type GalleryItem = NonNullable<CollegeDetails["gallery"]>[number]

/**
 * Campus gallery grid with a lightbox. Data is entered via the admin/agent
 * panel into `details.gallery[]`. Renders nothing until images are added.
 */
export default function GalleryGrid({ gallery, collegeName }: { gallery?: GalleryItem[]; collegeName: string }) {
  const [active, setActive] = useState<number | null>(null)
  if (!gallery?.length) return null

  const close = () => setActive(null)
  const prev = () => setActive(i => (i === null ? i : (i - 1 + gallery.length) % gallery.length))
  const next = () => setActive(i => (i === null ? i : (i + 1) % gallery.length))

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {gallery.map((g, i) => (
          <button
            key={i}
            onClick={() => setActive(i)}
            className="group relative aspect-video rounded-xl overflow-hidden bg-gray-100 border border-gray-100"
          >
            {g.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={g.image} alt={g.caption || `${collegeName} campus ${i + 1}`} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-300"><ImageIcon className="w-6 h-6" /></div>
            )}
            {g.caption && (
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent text-white text-[11px] px-2 py-1.5 text-left line-clamp-1">
                {g.caption}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Lightbox */}
      {active !== null && (
        <div className="fixed inset-0 z-[200] bg-black/85 flex items-center justify-center p-4" onClick={close}>
          <button onClick={close} className="absolute top-4 right-4 text-white/80 hover:text-white" aria-label="Close">
            <X className="w-7 h-7" />
          </button>
          {gallery.length > 1 && (
            <button onClick={(e) => { e.stopPropagation(); prev() }} className="absolute left-3 sm:left-6 text-white/80 hover:text-white" aria-label="Previous">
              <ChevronLeft className="w-9 h-9" />
            </button>
          )}
          <figure className="max-w-4xl max-h-[85vh]" onClick={(e) => e.stopPropagation()}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={gallery[active].image} alt={gallery[active].caption || collegeName} className="max-w-full max-h-[78vh] object-contain rounded-lg mx-auto" />
            {gallery[active].caption && (
              <figcaption className="text-center text-white/80 text-sm mt-3">{gallery[active].caption}</figcaption>
            )}
          </figure>
          {gallery.length > 1 && (
            <button onClick={(e) => { e.stopPropagation(); next() }} className="absolute right-3 sm:right-6 text-white/80 hover:text-white" aria-label="Next">
              <ChevronRight className="w-9 h-9" />
            </button>
          )}
        </div>
      )}
    </>
  )
}
