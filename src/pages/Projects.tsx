import { useState } from 'react'
import { Button, Card, confirmDelete, Empty, ErrorBanner, Field, Input, Modal, PageHeader, Select, Textarea } from '../components/ui'
import { PhotoCarousel } from '../components/PhotoCarousel'
import { FileDrop } from '../components/FileDrop'
import { useFabrics, useProjects } from '../lib/data'
import { downloadFile, fmtSize, imageToDataUrl, MAX_PATTERN_BYTES, toStoredFile } from '../lib/files'
import { fmtDate, now, uid } from '../lib/storage'
import type { Project } from '../types'

const blank = (): Project => ({
  id: uid(), title: '', description: '', photos: [], patterns: [], notes: '', createdAt: now(), updatedAt: now(),
})

export default function ProjectsPage() {
  const [projects, setProjects, error] = useProjects()
  const [fabrics] = useFabrics()
  const [q, setQ] = useState('')
  const [editing, setEditing] = useState<Project | null>(null)
  const [viewing, setViewing] = useState<Project | null>(null)
  const [warn, setWarn] = useState<string | null>(null)

  const fabricName = (id?: string) => fabrics.find((f) => f.id === id)?.name
  const shown = projects
    .filter((p) => !q || (p.title + p.description).toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))

  const save = () => {
    if (!editing || !editing.title.trim()) return
    const p = { ...editing, updatedAt: now() }
    setProjects((l) => (l.some((x) => x.id === p.id) ? l.map((x) => (x.id === p.id ? p : x)) : [p, ...l]))
    setEditing(null)
  }
  const remove = (p: Project) => {
    if (!confirmDelete(p.title)) return
    setProjects((l) => l.filter((x) => x.id !== p.id))
    setViewing(null)
  }

  const addPhotos = async (files: File[]) => {
    const imgs = await Promise.all(files.filter((f) => f.type.startsWith('image/')).map((f) => imageToDataUrl(f)))
    setEditing((e) => e && { ...e, photos: [...e.photos, ...imgs] })
  }
  const addPatterns = async (files: File[]) => {
    const ok = files.filter((f) => f.size <= MAX_PATTERN_BYTES || f.type.startsWith('image/'))
    setWarn(ok.length < files.length ? `Файлы больше ${fmtSize(MAX_PATTERN_BYTES)} пропущены — хранилище браузера ограничено.` : null)
    const stored = await Promise.all(ok.map(toStoredFile))
    setEditing((e) => e && { ...e, patterns: [...e.patterns, ...stored] })
  }

  return (
    <>
      <PageHeader title="Мои проекты" subtitle="Идеи, работы в процессе и готовые вещи" action={<Button onClick={() => setEditing(blank())}>+ Новый проект</Button>} />
      <ErrorBanner msg={error} />
      <div className="flex flex-wrap gap-3 mb-8">
        <Input className="flex-1 min-w-60 !rounded-full" placeholder="🔍 Поиск проектов" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {shown.length === 0 ? <Empty text="Проектов пока нет — начните с первой идеи" /> : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {shown.map((p) => (
            <Card key={p.id} onClick={() => setViewing(p)} className="overflow-hidden">
              <PhotoCarousel photos={p.photos} alt={p.title} fallback="👗" />
              <div className="p-5">
                <h3 className="text-xl">{p.title}</h3>
                <p className="text-sm text-muted mt-2 line-clamp-2">{p.description}</p>
                <div className="text-xs text-muted mt-3">{fmtDate(p.updatedAt)}{fabricName(p.fabricId) && ` · ${fabricName(p.fabricId)}`}</div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {viewing && (
        <Modal title={viewing.title} onClose={() => setViewing(null)} wide>
          <div className="text-xs text-muted">Создан {fmtDate(viewing.createdAt)} · обновлён {fmtDate(viewing.updatedAt)}</div>
          {viewing.photos.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-5">
              {viewing.photos.map((src, i) => <img key={i} src={src} alt="" className="rounded-2xl aspect-square object-cover w-full" />)}
            </div>
          )}
          {viewing.description && <p className="mt-5 whitespace-pre-wrap">{viewing.description}</p>}
          {fabricName(viewing.fabricId) && <p className="mt-5 text-sm"><b>Ткань:</b> {fabricName(viewing.fabricId)}</p>}
          {viewing.patterns.length > 0 && (
            <div className="mt-6">
              <h3 className="text-lg mb-2">Выкройки</h3>
              <ul className="space-y-2">
                {viewing.patterns.map((f) => (
                  <li key={f.id} className="flex items-center justify-between bg-cream rounded-xl px-4 py-3 text-sm">
                    <span className="truncate">📄 {f.name} <span className="text-muted">· {fmtSize(f.size)}</span></span>
                    <Button variant="outline" className="!py-1.5" onClick={() => downloadFile(f)}>Скачать</Button>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {viewing.notes && <><h3 className="text-lg mt-6 mb-1">Заметки</h3><p className="text-muted whitespace-pre-wrap">{viewing.notes}</p></>}
          <div className="flex justify-between mt-8">
            <Button variant="danger" onClick={() => remove(viewing)}>Удалить</Button>
            <Button onClick={() => { setEditing(viewing); setViewing(null) }}>Редактировать</Button>
          </div>
        </Modal>
      )}

      {editing && (
        <Modal title={projects.some((p) => p.id === editing.id) ? 'Редактирование проекта' : 'Новый проект'} onClose={() => setEditing(null)} wide>
          <div className="space-y-4">
            <Field label="Название"><Input autoFocus value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} /></Field>
            <Field label="Ткань">
                <Select value={editing.fabricId ?? ''} onChange={(e) => setEditing({ ...editing, fabricId: e.target.value || undefined })}>
                  <option value="">Не выбрана</option>
                  {fabrics.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                </Select>
              </Field>
            <Field label="Описание"><Textarea value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></Field>
            <Field label="Фотографии">
              {editing.photos.length > 0 && (
                <div className="grid grid-cols-4 gap-2 mb-2">
                  {editing.photos.map((src, i) => (
                    <div key={i} className="relative">
                      <img src={src} alt="" className="aspect-square object-cover rounded-xl w-full" />
                      <button onClick={() => setEditing({ ...editing, photos: editing.photos.filter((_, j) => j !== i) })} className="absolute top-1 right-1 bg-white/90 rounded-full w-6 h-6 text-sm cursor-pointer">×</button>
                    </div>
                  ))}
                </div>
              )}
              <FileDrop accept="image/*" multiple onFiles={addPhotos}>Перетащите фото сюда или нажмите, чтобы выбрать</FileDrop>
            </Field>
            <Field label="Выкройки (PDF, изображения)">
              {editing.patterns.map((f) => (
                <div key={f.id} className="flex items-center justify-between bg-cream rounded-xl px-4 py-2 text-sm mb-2">
                  <span className="truncate">📄 {f.name} <span className="text-muted">· {fmtSize(f.size)}</span></span>
                  <button onClick={() => setEditing({ ...editing, patterns: editing.patterns.filter((x) => x.id !== f.id) })} className="text-muted hover:text-ink cursor-pointer">×</button>
                </div>
              ))}
              {warn && <div className="text-xs text-red-700 mb-2">{warn}</div>}
              <FileDrop accept=".pdf,image/*" multiple onFiles={addPatterns}>Перетащите выкройки сюда (до {fmtSize(MAX_PATTERN_BYTES)} каждая)</FileDrop>
            </Field>
            <Field label="Заметки"><Textarea value={editing.notes} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} /></Field>
          </div>
          <div className="flex justify-end gap-3 mt-8">
            <Button variant="ghost" onClick={() => setEditing(null)}>Отмена</Button>
            <Button onClick={save} disabled={!editing.title.trim()}>Сохранить</Button>
          </div>
        </Modal>
      )}
    </>
  )
}
