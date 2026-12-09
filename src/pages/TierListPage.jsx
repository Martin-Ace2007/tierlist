import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import ElementCard from '../components/ElementCard.jsx'
import { getTierList, deleteTierList } from '../features/tierlists/tierlistService'
import { initialPlacement, textColorFor, formatDate } from '../features/tierlists/tierlistUtils'
import { exportPNG } from '../features/export/exportPNG'
import { useAsync } from '../hooks/useAsync'

export default function TierListPage() {
  const { id } = useParams()
  const nav = useNavigate()
  const boardRef = useRef(null)
  const { loading, data: tl, error } = useAsync(() => getTierList(id), [id])
  const [placement, setPlacement] = useState({}) // copia de trabajo local: nunca se envía al servidor
  const [selected, setSelected] = useState(null)
  const [msg, setMsg] = useState('')

  useEffect(() => { if (tl) setPlacement(initialPlacement(tl.elementos)) }, [tl])

  if (loading) return <div className="wrap section"><p className="muted">Cargando…</p></div>
  if (error || !tl) return <div className="wrap empty"><h1>No encontramos esta Tier List</h1><Link className="btn" to="/explorar">Volver al catálogo</Link></div>

  const place = (elId, catId) => { setPlacement((p) => ({ ...p, [elId]: catId })); setSelected(null) }
  const inCat = (catId) => tl.elementos.filter((e) => placement[e.id_elemento] === catId)
  const dropOn = (catId) => (e) => { e.preventDefault(); const elId = e.dataTransfer.getData('text/plain'); if (elId) place(elId, catId) }
  const allow = (e) => e.preventDefault()
  const onSelect = (elId) => setSelected((s) => (s === elId ? null : elId))

  const remove = async () => {
    const clave = window.prompt('Introduce la clave de eliminación de esta Tier List:')
    if (!clave) return
    try {
      if (await deleteTierList(tl.id_tierlist, clave)) nav('/explorar')
      else setMsg('Clave incorrecta. No se eliminó la Tier List.')
    } catch (e) { setMsg(e.message) }
  }
  const download = async () => {
    try { await exportPNG(boardRef.current, tl.nombre_tierlist) } catch { setMsg('No se pudo exportar la imagen.') }
  }

  const Zone = ({ catId, children, className }) => (
    <div className={className} onDragOver={allow} onDrop={dropOn(catId)}
         onClick={(e) => { if (selected && e.target === e.currentTarget) place(selected, catId) }}>{children}</div>
  )

  return (
    <div className="wrap section">
      <header className="tl-head">
        <h1>{tl.nombre_tierlist}</h1>
        <p>{tl.descripcion}</p>
        <small className="muted">Publicada el {formatDate(tl.fecha_creacion)}</small>
      </header>
      <p className="notice" role="status">Estás trabajando en una copia temporal. Al salir o recargar, la Tier List vuelve a su estado original.</p>
      <p className="muted hint">{selected ? 'Toca una fila para colocar el elemento seleccionado.' : 'Arrastra los elementos a una fila, o tócalos y luego toca la fila.'}</p>

      <div ref={boardRef} className="board">
        {tl.categorias.map((c) => (
          <div className="tier" key={c.id_categoria}>
            <div className="tier-label" style={{ background: c.color_categoria, color: textColorFor(c.color_categoria) }}>{c.nombre_categoria}</div>
            <Zone catId={c.id_categoria} className={`tier-drop${selected ? ' armed' : ''}`}>
              {inCat(c.id_categoria).map((e) => <ElementCard key={e.id_elemento} elemento={e} selected={selected === e.id_elemento} onSelect={onSelect} />)}
            </Zone>
          </div>
        ))}
      </div>

      <h2 className="pool-title">Sin clasificar</h2>
      <Zone catId={null} className={`pool${selected ? ' armed' : ''}`}>
        {inCat(null).map((e) => <ElementCard key={e.id_elemento} elemento={e} selected={selected === e.id_elemento} onSelect={onSelect} />)}
        {inCat(null).length === 0 && <span className="muted">Todo clasificado. Suelta aquí un elemento para sacarlo de su fila.</span>}
      </Zone>

      <div className="row actions">
        <button className="btn" onClick={() => setPlacement(initialPlacement(tl.elementos))}>Restablecer copia</button>
        <button className="btn ghost" onClick={download}>Descargar PNG</button>
        <button className="btn danger" onClick={remove}>Eliminar publicación</button>
      </div>
      {msg && <p className="error" role="alert">{msg}</p>}
    </div>
  )
}
