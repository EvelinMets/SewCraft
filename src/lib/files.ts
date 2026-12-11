import type { StoredFile } from '../types'
import { uid } from './storage'

const readAsDataUrl = (file: Blob) =>
  new Promise<string>((res, rej) => {
    const r = new FileReader()
    r.onload = () => res(r.result as string)
    r.onerror = () => rej(r.error)
    r.readAsDataURL(file)
  })

/** Downscale image so it fits comfortably in localStorage. */
export async function imageToDataUrl(file: File, max = 1000): Promise<string> {
  const src = await readAsDataUrl(file)
  return new Promise((res) => {
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = Math.round(img.width * scale)
      c.height = Math.round(img.height * scale)
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
      res(c.toDataURL('image/jpeg', 0.8))
    }
    img.onerror = () => res(src)
    img.src = src
  })
}

export const MAX_PATTERN_BYTES = 1.5 * 1024 * 1024

export async function toStoredFile(file: File): Promise<StoredFile> {
  const data = file.type.startsWith('image/') ? await imageToDataUrl(file, 1600) : await readAsDataUrl(file)
  return { id: uid(), name: file.name, type: file.type, size: file.size, data }
}

export function downloadFile(f: StoredFile) {
  const a = document.createElement('a')
  a.href = f.data
  a.download = f.name
  a.click()
}

export const fmtSize = (b: number) => (b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} МБ` : `${Math.max(1, Math.round(b / 1024))} КБ`)
