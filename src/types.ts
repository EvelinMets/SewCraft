export interface Measurements {
  bust: string
  waist: string
  hip: string
  neck: string
  shoulder: string
  arm: string
  legInner: string
  legOuter: string
  height: string
  custom: { id: string; name: string; value: string }[]
  updatedAt: string
}

export interface StoredFile {
  id: string
  name: string
  type: string
  size: number
  data: string // data URL
}

export interface Project {
  id: string
  title: string
  description: string
  photos: string[]
  patterns: StoredFile[]
  fabricId?: string
  notes: string
  createdAt: string
  updatedAt: string
}

export type EquipmentCategory = 'machine' | 'foot'

export interface Equipment {
  id: string
  name: string
  description: string
  photo?: string
  manual?: StoredFile
  category: EquipmentCategory
  notes: string
  createdAt: string
}

export interface Fabric {
  id: string
  name: string
  photo?: string
  density: string
  stretch: string
  transparency: string
  shrinkage: string
  care: string
  needles: string
  threads: string
  feet: string
  tips: string
  cuttingTips: string
  custom?: boolean
}
