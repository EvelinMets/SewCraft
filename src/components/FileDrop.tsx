import { useRef, useState, type ReactNode } from 'react'

export function FileDrop({ accept, multiple, onFiles, children }: { accept: string; multiple?: boolean; onFiles: (f: File[]) => void; children?: ReactNode }) {
  const ref = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)
  return (
    <div
      onClick={() => ref.current?.click()}
      onDragOver={(e) => { e.preventDefault(); setOver(true) }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); onFiles(Array.from(e.dataTransfer.files)) }}
      className={`cursor-pointer rounded-2xl border-2 border-dashed px-4 py-6 text-center text-sm text-muted transition ${over ? 'border-accent bg-sand' : 'border-line bg-cream/50 hover:bg-sand/50'}`}
    >
      {children ?? 'Перетащите файлы сюда или нажмите для выбора'}
      <input ref={ref} type="file" hidden accept={accept} multiple={multiple}
        onChange={(e) => { onFiles(Array.from(e.target.files ?? [])); e.target.value = '' }} />
    </div>
  )
}
