import { useEffect, useMemo, useRef, useState } from 'react'
// legacy-сборка работает и в старых версиях Safari/браузеров
import * as pdfjs from 'pdfjs-dist/legacy/build/pdf.mjs'
import type { PDFDocumentProxy } from 'pdfjs-dist/legacy/build/pdf.mjs'
import 'pdfjs-dist/web/pdf_viewer.css'
import workerUrl from 'pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl

const MIN_QUERY = 2

function PageView({ pdf, num, scale, query, refCb }: {
  pdf: PDFDocumentProxy; num: number; scale: number; query: string; refCb: (el: HTMLDivElement | null) => void
}) {
  const wrap = useRef<HTMLDivElement | null>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const textBox = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const [rendered, setRendered] = useState(0)
  const [size, setSize] = useState<{ w: number; h: number } | null>(null)
  const [rects, setRects] = useState<{ x: number; y: number; w: number; h: number }[]>([])

  // размер-заглушка, пока страница не отрисована
  useEffect(() => {
    let off = false
    pdf.getPage(num).then((p) => { if (!off) { const v = p.getViewport({ scale }); setSize({ w: v.width, h: v.height }) } })
    return () => { off = true }
  }, [pdf, num, scale])

  useEffect(() => {
    const el = wrap.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setVisible(true), { rootMargin: '800px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (!visible) return
    let off = false
    let task: { cancel: () => void; promise: Promise<unknown> } | null = null
    let tl: InstanceType<typeof pdfjs.TextLayer> | null = null
    ;(async () => {
      const page = await pdf.getPage(num)
      const v = page.getViewport({ scale })
      const c = canvas.current
      const box = textBox.current
      if (off || !c || !box) return
      const dpr = window.devicePixelRatio || 1
      c.width = Math.floor(v.width * dpr)
      c.height = Math.floor(v.height * dpr)
      task = page.render({ canvas: c, canvasContext: c.getContext('2d')!, viewport: v, transform: dpr !== 1 ? [dpr, 0, 0, dpr, 0, 0] : undefined })
      try { await task.promise } catch { return }
      if (off) return
      box.replaceChildren()
      tl = new pdfjs.TextLayer({ textContentSource: page.streamTextContent(), container: box, viewport: v })
      try { await tl.render() } catch { return }
      if (!off) setRendered((n) => n + 1)
    })()
    return () => { off = true; task?.cancel(); tl?.cancel() }
  }, [visible, pdf, num, scale])

  // подсветка совпадений по реальным позициям текстового слоя
  useEffect(() => {
    const q = query.toLowerCase()
    const box = textBox.current
    const w = wrap.current
    if (!rendered || !box || !w || q.length < MIN_QUERY) { setRects([]); return }
    const origin = w.getBoundingClientRect()
    const out: { x: number; y: number; w: number; h: number }[] = []
    box.querySelectorAll('span').forEach((sp) => {
      const node = sp.firstChild
      if (!node || node.nodeType !== Node.TEXT_NODE) return
      const text = (node.textContent ?? '').toLowerCase()
      for (let i = text.indexOf(q); i !== -1; i = text.indexOf(q, i + q.length)) {
        const r = document.createRange()
        r.setStart(node, i)
        r.setEnd(node, i + q.length)
        for (const cr of Array.from(r.getClientRects())) out.push({ x: cr.left - origin.left, y: cr.top - origin.top, w: cr.width, h: cr.height })
      }
    })
    setRects(out)
  }, [rendered, query])

  return (
    <div ref={(el) => { wrap.current = el; refCb(el) }} className="relative bg-white shadow-soft mx-auto mb-4"
      style={{ width: size?.w, height: size?.h, minHeight: 200, ['--total-scale-factor' as string]: scale }}>
      <canvas ref={canvas} style={{ width: size?.w, height: size?.h }} className="block" />
      {rects.map((r, i) => <div key={i} className="absolute rounded-sm bg-yellow-300/60 mix-blend-multiply pointer-events-none" style={{ left: r.x, top: r.y, width: r.w, height: r.h }} />)}
      <div ref={textBox} className="textLayer" />
      <span className="absolute bottom-2 right-3 text-[11px] text-muted">{num}</span>
    </div>
  )
}

export function ManualViewer({ url, title, onClose }: { url: string; title: string; onClose: () => void }) {
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null)
  const [texts, setTexts] = useState<(string | undefined)[]>([])
  const [error, setError] = useState<string | null>(null)
  const [input, setInput] = useState('')
  const [query, setQuery] = useState('')
  const [width, setWidth] = useState(800)
  const [active, setActive] = useState(0)
  const main = useRef<HTMLDivElement>(null)
  const pageEls = useRef<Record<number, HTMLDivElement | null>>({})
  const jumped = useRef('')

  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [onClose])

  useEffect(() => {
    const t = setTimeout(() => setQuery(input.trim()), 200)
    return () => clearTimeout(t)
  }, [input])

  useEffect(() => {
    if (!main.current) return
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width))
    ro.observe(main.current)
    return () => ro.disconnect()
  }, [])

  useEffect(() => {
    let off = false
    const task = pdfjs.getDocument({ url })
    const timer = setTimeout(() => { if (!off) setError('Руководство не загрузилось. Обновите страницу или скачайте PDF.') }, 20000)
    task.promise.then(async (doc) => {
      clearTimeout(timer)
      if (off) return
      setError(null)
      setPdf(doc)
      setTexts(new Array(doc.numPages).fill(undefined))
      for (let i = 1; i <= doc.numPages && !off; i++) {
        const tc = await (await doc.getPage(i)).getTextContent()
        const full = tc.items.map((x) => ('str' in x ? x.str : '')).join(' ').replace(/\s+/g, ' ')
        if (off) return
        setTexts((prev) => { const n = prev.slice(); n[i - 1] = full; return n })
      }
    }).catch((e) => { clearTimeout(timer); console.error('PDF', e); if (!off) setError('Не удалось открыть PDF') })
    // закрываем только когда загрузка завершилась, чтобы не оборвать соседний запуск (StrictMode)
    return () => { off = true; clearTimeout(timer); task.promise.then(() => task.destroy(), () => task.destroy()) }
  }, [url])

  const loaded = texts.filter((t) => t !== undefined).length
  const scale = Math.max(0.6, Math.min(1.6, (width - 32) / 595))

  const results = useMemo(() => {
    const q = query.toLowerCase()
    if (q.length < MIN_QUERY) return []
    const out: { page: number; count: number; snippet: string }[] = []
    texts.forEach((full, idx) => {
      if (!full) return
      const low = full.toLowerCase()
      let count = 0
      for (let i = low.indexOf(q); i !== -1; i = low.indexOf(q, i + q.length)) count++
      if (!count) return
      const at = low.indexOf(q)
      out.push({ page: idx + 1, count, snippet: (at > 40 ? '…' : '') + full.slice(Math.max(0, at - 40), at + q.length + 70) + '…' })
    })
    return out
  }, [texts, query])

  const total = results.reduce((a, r) => a + r.count, 0)
  const goto = (page: number) => pageEls.current[page]?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  const step = (d: number) => {
    if (!results.length) return
    const n = (active + d + results.length) % results.length
    setActive(n)
    goto(results[n].page)
  }
  useEffect(() => { setActive(0); jumped.current = '' }, [query])
  // при новом запросе — сразу к первой найденной странице
  useEffect(() => {
    if (results.length && jumped.current !== query) { jumped.current = query; setTimeout(() => goto(results[0].page), 50) }
  }, [results, query]) // eslint-disable-line react-hooks/exhaustive-deps

  const mark = (text: string) => {
    const i = text.toLowerCase().indexOf(query.toLowerCase())
    if (i < 0) return text
    return <>{text.slice(0, i)}<mark className="bg-yellow-200 rounded px-0.5">{text.slice(i, i + query.length)}</mark>{text.slice(i + query.length)}</>
  }

  return (
    <div className="fixed inset-0 z-[60] bg-cream flex flex-col">
      <div className="bg-white border-b border-line px-4 md:px-6 py-3 flex flex-wrap items-center gap-3">
        <h2 className="text-lg md:text-xl mr-auto truncate">{title}</h2>
        <div className="flex items-center gap-2 flex-1 min-w-60 max-w-xl">
          <input autoFocus value={input} onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && step(e.shiftKey ? -1 : 1)}
            placeholder="🔍 Поиск по руководству"
            className="w-full rounded-full border border-line bg-white px-4 py-2 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/20" />
          {query.length >= MIN_QUERY && (
            <>
              <span className="text-xs text-muted whitespace-nowrap">{total ? `${active + 1}/${results.length} стр.` : 'нет'}</span>
              <button onClick={() => step(-1)} className="w-8 h-8 rounded-full hover:bg-sand cursor-pointer" aria-label="Назад">↑</button>
              <button onClick={() => step(1)} className="w-8 h-8 rounded-full hover:bg-sand cursor-pointer" aria-label="Дальше">↓</button>
            </>
          )}
        </div>
        <button onClick={onClose} className="text-muted hover:text-ink text-3xl leading-none cursor-pointer" aria-label="Закрыть">×</button>
      </div>

      <div className="flex-1 flex min-h-0">
        <aside className="hidden md:block w-80 shrink-0 bg-white border-r border-line overflow-y-auto p-4">
          {pdf && loaded < pdf.numPages && <div className="text-xs text-muted mb-3">Индексирую текст… {loaded}/{pdf.numPages}</div>}
          {query.length < MIN_QUERY ? (
            <p className="text-sm text-muted">Введите слово или фразу — найду страницы с совпадениями. Enter — следующее.</p>
          ) : results.length === 0 ? (
            <p className="text-sm text-muted">Ничего не найдено{pdf && loaded < pdf.numPages ? ' (индексация не закончена)' : ''}.</p>
          ) : (
            <ul className="space-y-2">
              <li className="text-xs text-muted">Совпадений: {total} на {results.length} стр.</li>
              {results.map((r, i) => (
                <li key={r.page}>
                  <button onClick={() => { setActive(i); goto(r.page) }}
                    className={`w-full text-left rounded-xl px-3 py-2 text-sm cursor-pointer ${i === active ? 'bg-sand' : 'hover:bg-cream'}`}>
                    <div className="font-semibold text-xs text-accent-dark mb-0.5">Стр. {r.page}{r.count > 1 && ` · ${r.count}×`}</div>
                    <div className="text-muted leading-snug">{mark(r.snippet)}</div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </aside>

        <div ref={main} className="flex-1 overflow-y-auto p-4">
          {error && <div className="text-red-700 text-sm">{error}</div>}
          {!pdf && !error && <div className="text-muted text-sm text-center py-20">Загрузка руководства…</div>}
          {pdf && Array.from({ length: pdf.numPages }, (_, i) => (
            <PageView key={i} pdf={pdf} num={i + 1} scale={scale} query={query}
              refCb={(el) => { pageEls.current[i + 1] = el }} />
          ))}
        </div>
      </div>
    </div>
  )
}
