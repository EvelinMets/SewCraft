import { useLocalStorage } from './storage'
import { seedFabrics } from './seedFabrics'
import type { Equipment, Fabric, Measurements, Project } from '../types'

export const emptyMeasurements: Measurements = {
  bust: '', waist: '', hip: '', neck: '', shoulder: '', arm: '', legInner: '', legOuter: '', height: '', custom: [], updatedAt: '',
}

export const useMeasurements = () => useLocalStorage<Measurements>('sewcraft.measurements', emptyMeasurements)
export const useProjects = () => useLocalStorage<Project[]>('sewcraft.projects', [])
const A150: Equipment = {
  id: 'brother-a150',
  name: 'Brother Innov-is A150',
  category: 'machine',
  createdAt: '2026-12-11T00:00:00.000Z',
  photo: '/equipment/a150.webp',
  manual: { id: 'a150-manual', name: 'Brother A150 — руководство пользователя (ru).pdf', type: 'application/pdf', size: 2263883, data: '/equipment/manual-ru.pdf' },
  description:
    'Электронная швейная машина Brother Innov-is A150.\n' +
    '• 150 встроенных строчек (рабочие, стрейч, декоративные) и 4 шрифта; строчки можно комбинировать и редактировать.\n' +
    '• 10 автоматических петель в один шаг.\n' +
    '• Автоматический нитевдеватель, кнопка обрезки нити, положение иглы вверх/вниз, старт/стоп без педали, ползунок ограничения скорости.\n' +
    '• ЖК-экран с подсветкой 3,64″: показывает строчку, длину, ширину и рекомендуемую лапку.\n' +
    '• Горизонтальная шпуля с лёгкой заправкой, LED-подсветка, свободный рукав.\n' +
    '• Макс. ширина строчки 7 мм, макс. длина 5 мм. Размер 419 × 196 × 307 мм, вес около 6,6 кг.',
  notes:
    'В комплекте 7 лап: универсальная, для молнии, для петли, для декоративных строчек, для обмётывания, для потайной подшивки, для пришивания пуговиц. ' +
    'Также: распарыватель и щёточка, шило, направляющая для квилтинга/края, иглы, шпульки, отвёртки, катушечные упоры (малый, средний, большой), твёрдый чехол.\n' +
    'Руководство пользователя на русском (код продукта 888-M70).',
}

// Разовая подстановка карточки A150 (фото и мануал лежат в public/equipment).
const SEED_FLAG = 'sewcraft.seed.a150.v2'
try {
  if (!localStorage.getItem(SEED_FLAG)) {
    const list: Equipment[] = JSON.parse(localStorage.getItem('sewcraft.equipment') || '[]')
    const rest = list.filter((e) => e.id !== A150.id)
    localStorage.setItem('sewcraft.equipment', JSON.stringify([A150, ...rest]))
    localStorage.setItem(SEED_FLAG, '1')
  }
} catch { /* хранилище недоступно */ }

export const useEquipment = () => useLocalStorage<Equipment[]>('sewcraft.equipment', [A150])
export const useFabrics = () => useLocalStorage<Fabric[]>('sewcraft.fabrics', seedFabrics)
