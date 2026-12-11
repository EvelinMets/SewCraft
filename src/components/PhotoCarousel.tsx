import { useState, type ReactNode } from 'react'

/** Листалка фото на карточке: стрелки не открывают проект. */
export function PhotoCarousel({ photos, alt, fallback, children }: { photos: string[]; alt: string; fallback: ReactNode; children?: ReactNode }) {
  const [i, setI] = useState(0)
  const idx = Math.min(i, Math.max(photos.length - 1, 0))
  const go = (d: number) => (e: React.MouseEvent) => {
    e.stopPropagation()
    setI((idx + d + photos.length) % photos.length)
  }
  const arrow = 'absolute top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 shadow-soft text-xl text-ink flex items-center justify-center cursor-pointer opacity-0 group-hover:opacity-100 focus:opacity-100 transition hover:bg-white'

  return (
    <div className="group relative aspect-[4/3] bg-sand flex items-center justify-center text-5xl overflow-hidden">
      {photos.length ? <img src={photos[idx]} alt={alt} className="w-full h-full object-cover" /> : fallback}
      {photos.length > 1 && (
        <>
          <button className={`${arrow} left-3`} onClick={go(-1)} aria-label="Предыдущее фото">‹</button>
          <button className={`${arrow} right-3`} onClick={go(1)} aria-label="Следующее фото">›</button>
          <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5">
            {photos.map((_, k) => <span key={k} className={`w-1.5 h-1.5 rounded-full ${k === idx ? 'bg-white' : 'bg-white/50'}`} />)}
          </div>
        </>
      )}
      {children}
    </div>
  )
}
