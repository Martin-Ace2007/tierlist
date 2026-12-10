import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../services/supabase'
import { createCategories } from '../features/categories/categoryService'
import { createElements } from '../features/elements/elementService'
import { DEFAULT_CATEGORIES, MAX_IMAGE_BYTES } from '../features/tierlists/tierlistUtils'

export default function Creator() {
  const nav = useNavigate()
  const [meta, setMeta] = useState({ nombre: '', descripcion: '', clave: '' })
  const [cats, setCats] = useState(DEFAULT_CATEGORIES.map((c) => ({ ...c })))
  const [items, setItems] = useState([])
  const [texto, setTexto] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const addText = () => { if (texto.trim()) { setItems([...items, { key: crypto.randomUUID(), texto: texto.trim() }]); setTexto('') } }
  const addImages = (files) => {
    const ok = []
    for (const f of files) {
      if (!f.type.startsWith('image/')) { setError(`“${f.name}” no es una imagen.`); continue }
      if (f.size > MAX_IMAGE_BYTES) { setError(`“${f.name}” supera los 3 MB.`); continue }
      ok.push({ key: crypto.randomUUID(), file: f, texto: f.name.replace(/\.[^.]+$/, ''), preview: URL.createObjectURL(f) })
    }
    setItems((s) => [...s, ...ok])
  }
  const setCat = (i, patch) => setCats(cats.map((c, k) => (k === i ? { ...c, ...patch } : c)))

  const publish = async (e) => {
    e.preventDefault(); setError('')
    if (!meta.nombre.trim()) return setError('Escribe un nombre para la Tier List.')
    if (meta.clave.length < 4) return setError('La clave de eliminación debe tener al menos 4 caracteres.')
    if (cats.length < 2 || cats.some((c) => !c.nombre.trim())) return setError('Define al menos dos categorías con nombre.')
    if (items.length < 2) return setError('Agrega al menos dos elementos.')
    setBusy(true)
    try {
    	const { data: id, error: e1 } = await supabase.rpc('crear_tierlist', {
  p_nombre: meta.nombre.trim(),
  p_descripcion: meta.descripcion.trim(),
  p_clave: meta.clave
})

if (e1) throw new Error('Error creando Tier List: ' + e1.message)

try {
  await createCategories(id, cats.map((c) => ({ ...c, nombre: c.nombre.trim() })))
} catch (err) {
  throw new Error('Error creando categorías: ' + err.message)
}

try {
  await createElements(id, items)
} catch (err) {
  throw new Error('Error creando elementos: ' + err.message)
}

nav(`/tierlist/${id}`)
    } catch (err) { setError(err.message); setBusy(false) }
  }

  return (
    <form className="wrap section creator" onSubmit={publish}>
      <h1>Crear Tier List</h1>
      <fieldset>
        <legend>Datos</legend>
        <label>Nombre<input value={meta.nombre} maxLength={80} onChange={(e) => setMeta({ ...meta, nombre: e.target.value })} /></label>
        <label>Descripción<textarea rows={2} value={meta.descripcion} onChange={(e) => setMeta({ ...meta, descripcion: e.target.value })} /></label>
        <label>Clave de eliminación<input type="password" value={meta.clave} onChange={(e) => setMeta({ ...meta, clave: e.target.value })} aria-describedby="ck" />
          <small id="ck" className="muted">Guárdala: es la única forma de eliminar la publicación después.</small></label>
      </fieldset>

      <fieldset>
        <legend>Categorías</legend>
        {cats.map((c, i) => (
          <div className="cat-row" key={i}>
            <input type="color" value={c.color} aria-label={`Color de la categoría ${i + 1}`} onChange={(e) => setCat(i, { color: e.target.value })} />
            <input value={c.nombre} maxLength={20} aria-label={`Nombre de la categoría ${i + 1}`} onChange={(e) => setCat(i, { nombre: e.target.value })} />
            <button type="button" className="btn ghost small" disabled={i === 0} onClick={() => { const n = [...cats]; [n[i - 1], n[i]] = [n[i], n[i - 1]]; setCats(n) }} aria-label="Subir">↑</button>
            <button type="button" className="btn ghost small" disabled={cats.length <= 2} onClick={() => setCats(cats.filter((_, k) => k !== i))}>Quitar</button>
          </div>
        ))}
        {cats.length < 10 && <button type="button" className="btn ghost small" onClick={() => setCats([...cats, { nombre: '', color: '#9b8cff' }])}>Agregar categoría</button>}
      </fieldset>

      <fieldset>
        <legend>Elementos</legend>
        <div className="row">
          <input value={texto} placeholder="Texto del elemento" onChange={(e) => setTexto(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); addText() } }} aria-label="Texto del elemento" />
          <button type="button" className="btn small" onClick={addText}>Agregar texto</button>
          <label className="btn ghost small file">Agregar imágenes<input type="file" accept="image/*" multiple hidden onChange={(e) => { addImages([...e.target.files]); e.target.value = '' }} /></label>
        </div>
        <div className="pool">
          {items.length === 0 && <span className="muted">Aún no hay elementos. Pueden ser texto o imágenes.</span>}
          {items.map((it) => (
            <span className={`el${it.preview ? ' el-img' : ''}`} key={it.key}>
              {it.preview ? <img src={it.preview} alt={it.texto} /> : <span>{it.texto}</span>}
              <button type="button" className="x" aria-label={`Quitar ${it.texto}`} onClick={() => setItems(items.filter((x) => x.key !== it.key))}>×</button>
            </span>
          ))}
        </div>
      </fieldset>

      {error && <p className="error" role="alert">{error}</p>}
      <button className="btn" disabled={busy}>{busy ? 'Publicando…' : 'Publicar Tier List'}</button>
    </form>
  )
}
