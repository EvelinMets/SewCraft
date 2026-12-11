import { useState } from 'react'
import { Button, Card, ErrorBanner, Field, Input, PageHeader } from '../components/ui'
import { useMeasurements } from '../lib/data'
import { BodyFigures } from '../components/BodyFigures'
import { fmtDate, now, uid } from '../lib/storage'
import type { Measurements } from '../types'

const FIELDS: [keyof Measurements, string][] = [
  ['bust', 'Обхват груди (ОГ)'],
  ['waist', 'Обхват талии (ОТ)'],
  ['hip', 'Обхват бёдер (ОБ)'],
  ['neck', 'Обхват шеи'],
  ['shoulder', 'Ширина плеч'],
  ['arm', 'Длина руки'],
  ['legInner', 'Длина ноги (внутренняя)'],
  ['legOuter', 'Длина ноги (внешняя)'],
  ['height', 'Рост'],
]

export default function MeasurementsPage() {
  const [saved, setSaved, error] = useMeasurements()
  const [draft, setDraft] = useState<Measurements>(saved)
  const [editing, setEditing] = useState(false)

  const start = () => { setDraft(saved); setEditing(true) }
  const save = () => { setSaved({ ...draft, updatedAt: now() }); setEditing(false) }
  const setField = (k: keyof Measurements, v: string) => setDraft({ ...draft, [k]: v })
  const setCustom = (id: string, patch: Partial<{ name: string; value: string }>) =>
    setDraft({ ...draft, custom: draft.custom.map((c) => (c.id === id ? { ...c, ...patch } : c)) })

  const m = editing ? draft : saved

  return (
    <>
      <PageHeader
        title="Мои параметры"
        subtitle={saved.updatedAt ? `Обновлено ${fmtDate(saved.updatedAt)} · все значения в сантиметрах` : 'Все значения в сантиметрах'}
        action={!editing && <Button onClick={start}>Редактировать</Button>}
      />
      <ErrorBanner msg={error} />
      <Card className="p-4 md:p-8 mb-8">
        <div className="max-w-3xl mx-auto"><BodyFigures m={m} /></div>
      </Card>
      <Card className="p-6 md:p-8">
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {FIELDS.map(([k, label]) =>
            editing ? (
              <Field key={k} label={label}>
                <Input type="number" min="0" step="0.5" value={draft[k] as string} onChange={(e) => setField(k, e.target.value)} placeholder="см" />
              </Field>
            ) : (
              <div key={k} className="rounded-2xl bg-cream px-5 py-4">
                <div className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</div>
                <div className="text-3xl font-extrabold mt-1">{m[k] ? <>{m[k] as string}<span className="text-base text-muted font-medium"> см</span></> : <span className="text-line">—</span>}</div>
              </div>
            ),
          )}
          {m.custom.map((c) =>
            editing ? (
              <div key={c.id} className="flex gap-2 items-end">
                <Field label="Название"><Input value={c.name} onChange={(e) => setCustom(c.id, { name: e.target.value })} placeholder="Например, длина спины" /></Field>
                <Field label="См"><Input type="number" step="0.5" className="w-24" value={c.value} onChange={(e) => setCustom(c.id, { value: e.target.value })} /></Field>
                <Button variant="danger" onClick={() => setDraft({ ...draft, custom: draft.custom.filter((x) => x.id !== c.id) })} aria-label="Удалить">✕</Button>
              </div>
            ) : (
              <div key={c.id} className="rounded-2xl bg-rose/40 px-5 py-4">
                <div className="text-xs font-semibold uppercase tracking-wide text-muted">{c.name || 'Без названия'}</div>
                <div className="text-3xl font-extrabold mt-1">{c.value || '—'}<span className="text-base text-muted font-medium"> см</span></div>
              </div>
            ),
          )}
        </div>
        {editing && (
          <div className="mt-8 flex flex-wrap gap-3">
            <Button variant="outline" onClick={() => setDraft({ ...draft, custom: [...draft.custom, { id: uid(), name: '', value: '' }] })}>+ Своя мерка</Button>
            <div className="flex-1" />
            <Button variant="ghost" onClick={() => setEditing(false)}>Отменить</Button>
            <Button onClick={save}>Сохранить</Button>
          </div>
        )}
      </Card>
    </>
  )
}
