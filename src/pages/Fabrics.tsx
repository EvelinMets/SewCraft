import { useMemo, useState } from 'react'
import { Button, Card, confirmDelete, Empty, ErrorBanner, Field, Input, Modal, PageHeader, Select, Textarea } from '../components/ui'
import { FileDrop } from '../components/FileDrop'
import { useFabrics } from '../lib/data'
import { imageToDataUrl } from '../lib/files'
import { uid } from '../lib/storage'
import type { Fabric } from '../types'

const blank = (): Fabric => ({
  id: uid(), name: '', density: '', stretch: '', transparency: '', shrinkage: '', care: '',
  needles: '', threads: '', feet: '', tips: '', cuttingTips: '', custom: true,
})

const TEXT_FIELDS: [keyof Fabric, string][] = [
  ['density', 'Плотность'], ['stretch', 'Растяжимость'], ['transparency', 'Прозрачность'], ['shrinkage', 'Усадка'], ['care', 'Уход'],
  ['needles', 'Иглы'], ['threads', 'Нитки'], ['feet', 'Лапки'],
]
const AREA_FIELDS: [keyof Fabric, string][] = [['tips', 'Особенности работы'], ['cuttingTips', 'Советы по раскрою']]

export default function FabricsPage() {
  const [fabrics, setFabrics, error] = useFabrics()
  const [q, setQ] = useState('')
  const [stretch, setStretch] = useState('')
  const [viewing, setViewing] = useState<Fabric | null>(null)
  const [editing, setEditing] = useState<Fabric | null>(null)

  const stretchOptions = useMemo(() => [...new Set(fabrics.map((f) => f.stretch).filter(Boolean))], [fabrics])
  const shown = fabrics.filter((f) => {
    const hay = Object.values(f).join(' ').toLowerCase()
    return (!q || f.name.toLowerCase().includes(q.toLowerCase()) || hay.includes(q.toLowerCase())) && (!stretch || f.stretch === stretch)
  })

  const save = () => {
    if (!editing || !editing.name.trim()) return
    setFabrics((l) => (l.some((f) => f.id === editing.id) ? l.map((f) => (f.id === editing.id ? editing : f)) : [...l, editing]))
    setEditing(null)
  }
  const remove = (f: Fabric) => {
    if (!confirmDelete(f.name)) return
    setFabrics((l) => l.filter((x) => x.id !== f.id))
    setViewing(null)
  }

  return (
    <>
      <PageHeader title="Справочник тканей" subtitle="Иглы, нитки и лапки для каждой ткани" action={<Button onClick={() => setEditing(blank())}>+ Добавить ткань</Button>} />
      <ErrorBanner msg={error} />
      <div className="flex flex-wrap gap-3 mb-6">
        <Input className="flex-1 min-w-60 !rounded-full" placeholder="🔍 Поиск по названию и характеристикам" value={q} onChange={(e) => setQ(e.target.value)} />
        <Select className="!w-56 !rounded-full" value={stretch} onChange={(e) => setStretch(e.target.value)}>
          <option value="">Любая растяжимость</option>
          {stretchOptions.map((s) => <option key={s}>{s}</option>)}
        </Select>
      </div>

      {shown.length === 0 ? <Empty text="Ничего не найдено" /> : (
        <Card className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead>
              <tr className="text-xs uppercase tracking-wide text-muted border-b border-line">
                <th className="p-4 w-20">Фото</th><th className="p-4">Название</th><th className="p-4">Плотность</th>
                <th className="p-4">Растяжимость</th><th className="p-4">Иглы</th><th className="p-4">Нитки</th><th className="p-4">Лапки</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((f) => (
                <tr key={f.id} onClick={() => setViewing(f)} className="border-b border-line/60 last:border-0 hover:bg-cream cursor-pointer align-top">
                  <td className="p-4">
                    <div className="w-12 h-12 rounded-xl bg-sand overflow-hidden flex items-center justify-center">{f.photo ? <img src={f.photo} alt="" className="w-full h-full object-cover" /> : '🧶'}</div>
                  </td>
                  <td className="p-4 font-bold text-base">{f.name}</td>
                  <td className="p-4">{f.density || '—'}</td>
                  <td className="p-4">{f.stretch || '—'}</td>
                  <td className="p-4">{f.needles || '—'}</td>
                  <td className="p-4">{f.threads || '—'}</td>
                  <td className="p-4">{f.feet || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}

      {viewing && (
        <Modal title={viewing.name} onClose={() => setViewing(null)} wide>
          {viewing.photo && <img src={viewing.photo} alt="" className="w-full max-h-72 object-cover rounded-2xl mb-6" />}
          <dl className="grid sm:grid-cols-2 gap-4">
            {TEXT_FIELDS.map(([k, label]) => (
              <div key={k} className="bg-cream rounded-2xl p-4">
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</dt>
                <dd className="mt-1">{(viewing[k] as string) || '—'}</dd>
              </div>
            ))}
          </dl>
          {AREA_FIELDS.map(([k, label]) => viewing[k] ? (
            <div key={k} className="mt-6"><h3 className="text-lg mb-1">{label}</h3><p className="text-muted whitespace-pre-wrap">{viewing[k] as string}</p></div>
          ) : null)}
          <div className="flex justify-between mt-8">
            <Button variant="danger" onClick={() => remove(viewing)}>Удалить</Button>
            <Button onClick={() => { setEditing(viewing); setViewing(null) }}>Редактировать</Button>
          </div>
        </Modal>
      )}

      {editing && (
        <Modal title={fabrics.some((f) => f.id === editing.id) ? 'Редактирование ткани' : 'Новая ткань'} onClose={() => setEditing(null)} wide>
          <div className="space-y-4">
            <Field label="Название"><Input autoFocus value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} /></Field>
            <div className="grid sm:grid-cols-2 gap-4">
              {TEXT_FIELDS.map(([k, label]) => (
                <Field key={k} label={label}><Input value={editing[k] as string} onChange={(e) => setEditing({ ...editing, [k]: e.target.value })} /></Field>
              ))}
            </div>
            {AREA_FIELDS.map(([k, label]) => (
              <Field key={k} label={label}><Textarea value={editing[k] as string} onChange={(e) => setEditing({ ...editing, [k]: e.target.value })} /></Field>
            ))}
            <Field label="Фото">
              {editing.photo && (
                <div className="relative mb-2">
                  <img src={editing.photo} alt="" className="w-full max-h-48 object-cover rounded-xl" />
                  <button onClick={() => setEditing({ ...editing, photo: undefined })} className="absolute top-2 right-2 bg-white/90 rounded-full w-7 h-7 cursor-pointer">×</button>
                </div>
              )}
              <FileDrop accept="image/*" onFiles={async (f) => f[0] && setEditing({ ...editing, photo: await imageToDataUrl(f[0], 700) })} />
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
