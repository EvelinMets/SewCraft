import { useState } from 'react'
import { Button, Card, confirmDelete, Empty, ErrorBanner, Field, Input, Modal, PageHeader, Select, Textarea } from '../components/ui'
import { ManualViewer } from '../components/ManualViewer'
import { FileDrop } from '../components/FileDrop'
import { useEquipment } from '../lib/data'
import { downloadFile, fmtSize, imageToDataUrl, MAX_PATTERN_BYTES, toStoredFile } from '../lib/files'
import { now, uid } from '../lib/storage'
import type { Equipment, EquipmentCategory } from '../types'

export const CATEGORIES: Record<EquipmentCategory, string> = {
  machine: 'Швейная машинка', foot: 'Лапка',
}
const ICONS: Record<EquipmentCategory, string> = { machine: '🪡', foot: '🦶' }

const blank = (): Equipment => ({ id: uid(), name: '', description: '', category: 'machine', notes: '', createdAt: now() })

export default function EquipmentPage() {
  const [items, setItems, error] = useEquipment()
  const [filter, setFilter] = useState<'all' | EquipmentCategory>('all')
  const [editing, setEditing] = useState<Equipment | null>(null)
  const [viewing, setViewing] = useState<Equipment | null>(null)
  const [reading, setReading] = useState<Equipment | null>(null)

  const shown = items.filter((i) => filter === 'all' || i.category === filter)
  const renderCard = (i: Equipment) => (
    <Card key={i.id} onClick={() => setViewing(i)} className="overflow-hidden">
            <div className="aspect-[4/3] bg-sand flex items-center justify-center text-5xl">
              {i.photo ? <img src={i.photo} alt={i.name} className="w-full h-full object-cover" /> : (ICONS[i.category] ?? "🧷")}
            </div>
            <div className="p-5">
              <div className="text-xs font-semibold uppercase tracking-wide text-accent-dark">{CATEGORIES[i.category] ?? "Другое"}</div>
              <h3 className="text-xl mt-1">{i.name}</h3>
              <p className="text-sm text-muted mt-2 line-clamp-2">{i.description}</p>
            </div>
          </Card>
    )
  const save = () => {
    if (!editing || !editing.name.trim()) return
    setItems((l) => (l.some((i) => i.id === editing.id) ? l.map((i) => (i.id === editing.id ? editing : i)) : [editing, ...l]))
    setEditing(null)
  }
  const remove = (e: Equipment) => {
    if (!confirmDelete(e.name)) return
    setItems((l) => l.filter((i) => i.id !== e.id))
    setViewing(null)
  }

  return (
    <>
      <PageHeader title="Моё оборудование" subtitle="Машинка и все приспособления" action={<Button onClick={() => setEditing(blank())}>+ Добавить</Button>} />
      <ErrorBanner msg={error} />
      <div className="flex flex-wrap gap-2 mb-8">
        {(['all', ...Object.keys(CATEGORIES)] as const).map((c) => (
          <button key={c} onClick={() => setFilter(c as typeof filter)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold cursor-pointer ${filter === c ? 'bg-accent text-white' : 'bg-cream text-muted hover:bg-sand'}`}>
            {c === 'all' ? 'Все' : CATEGORIES[c as EquipmentCategory]}
          </button>
        ))}
      </div>
      {shown.length === 0 ? <Empty text="Пока ничего нет — добавьте свою машинку или приспособление" /> : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">{shown.map(renderCard)}</div>
      )}

      {viewing && (
        <Modal title={viewing.name} onClose={() => setViewing(null)}>
          {viewing.photo && <img src={viewing.photo} alt="" className="w-full rounded-2xl mb-5" />}
          <div className="text-xs font-semibold uppercase tracking-wide text-accent-dark">{CATEGORIES[viewing.category] ?? "Другое"}</div>
          <p className="mt-3 whitespace-pre-wrap">{viewing.description || '—'}</p>
          {viewing.manual && (
            <div className="mt-6 flex items-center justify-between bg-cream rounded-xl px-4 py-3 text-sm">
              <span className="truncate">📘 {viewing.manual.name} <span className="text-muted">· {fmtSize(viewing.manual.size)}</span></span>
              <div className="flex gap-2 shrink-0">
                <Button className="!py-1.5" onClick={() => setReading(viewing)}>Читать</Button>
                <Button variant="outline" className="!py-1.5" onClick={() => downloadFile(viewing.manual!)}>Скачать</Button>
              </div>
            </div>
          )}
          {viewing.notes && <><h3 className="text-lg mt-6 mb-1">Заметки по использованию</h3><p className="text-muted whitespace-pre-wrap">{viewing.notes}</p></>}
          <div className="flex justify-between mt-8">
            <Button variant="danger" onClick={() => remove(viewing)}>Удалить</Button>
            <Button onClick={() => { setEditing(viewing); setViewing(null) }}>Редактировать</Button>
          </div>
        </Modal>
      )}

      {reading?.manual && <ManualViewer url={reading.manual.data} title={`${reading.name} — руководство`} onClose={() => setReading(null)} />}

      {editing && (
        <Modal title={items.some((i) => i.id === editing.id) ? 'Редактирование' : 'Новое оборудование'} onClose={() => setEditing(null)}>
          <div className="space-y-4">
            <Field label="Название"><Input autoFocus value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></Field>
            <Field label="Категория">
              <Select value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value as EquipmentCategory })}>
                {Object.entries(CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </Select>
            </Field>
            <Field label="Описание"><Textarea value={editing.description} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></Field>
            <Field label="Заметки по использованию"><Textarea value={editing.notes} onChange={(e) => setEditing({ ...editing, notes: e.target.value })} /></Field>
            <Field label="Мануал (PDF)">
              {editing.manual && (
                <div className="flex items-center justify-between bg-cream rounded-xl px-4 py-2 text-sm mb-2">
                  <span className="truncate">📘 {editing.manual.name} <span className="text-muted">· {fmtSize(editing.manual.size)}</span></span>
                  <button onClick={() => setEditing({ ...editing, manual: undefined })} className="text-muted hover:text-ink cursor-pointer">×</button>
                </div>
              )}
              <FileDrop accept=".pdf" onFiles={async (f) => {
                if (!f[0]) return
                if (f[0].size > MAX_PATTERN_BYTES) return alert(`Файл больше ${fmtSize(MAX_PATTERN_BYTES)} — хранилище браузера ограничено.`)
                setEditing({ ...editing, manual: await toStoredFile(f[0]) })
              }}>Перетащите PDF с мануалом (до {fmtSize(MAX_PATTERN_BYTES)})</FileDrop>
            </Field>
            <Field label="Фото">
              {editing.photo && (
                <div className="relative mb-2">
                  <img src={editing.photo} alt="" className="w-full max-h-56 object-cover rounded-xl" />
                  <button onClick={() => setEditing({ ...editing, photo: undefined })} className="absolute top-2 right-2 bg-white/90 rounded-full w-7 h-7 cursor-pointer">×</button>
                </div>
              )}
              <FileDrop accept="image/*" onFiles={async (f) => f[0] && setEditing({ ...editing, photo: await imageToDataUrl(f[0], 900) })} />
            </Field>
          </div>
          <div className="flex justify-end gap-3 mt-8">
            <Button variant="ghost" onClick={() => setEditing(null)}>Отмена</Button>
            <Button onClick={save} disabled={!editing.name.trim()}>Сохранить</Button>
          </div>
        </Modal>
      )}
    </>
  )
}
