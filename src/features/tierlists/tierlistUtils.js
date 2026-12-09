export const DEFAULT_CATEGORIES = [
  { nombre: 'S', color: '#ff5a5f' }, { nombre: 'A', color: '#ff9f43' },
  { nombre: 'B', color: '#ffd93d' }, { nombre: 'C', color: '#6bcb77' }, { nombre: 'D', color: '#4d96ff' },
]
export const MAX_IMAGE_BYTES = 3 * 1024 * 1024

export const formatDate = (iso) => new Date(iso).toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: 'numeric' })

// Mapa { id_elemento: id_categoria | null } que representa la copia de trabajo local
export const initialPlacement = (elementos) => Object.fromEntries(elementos.map((e) => [e.id_elemento, e.id_categoria ?? null]))

export const textColorFor = (hex) => {
  const n = parseInt(hex.replace('#', ''), 16)
  const lum = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255
  return lum > 0.6 ? '#14213d' : '#fff'
}
