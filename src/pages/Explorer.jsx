import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import TierListCard from '../components/TierListCard.jsx'
import { listTierLists } from '../features/tierlists/tierlistService'
import { useAsync } from '../hooks/useAsync'

export default function Explorer() {
  const [input, setInput] = useState('')
  const [search, setSearch] = useState('')
  useEffect(() => { const t = setTimeout(() => setSearch(input), 300); return () => clearTimeout(t) }, [input])
  const { loading, data, error } = useAsync(() => listTierLists({ search }), [search])

  return (
    <div className="wrap section">
      <h1>Explorar Tier Lists</h1>
      <label className="search">
        <span className="sr">Buscar por nombre</span>
        <input type="search" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Buscar por nombre…" />
      </label>
      {loading && <p className="muted">Buscando…</p>}
      {error && <p className="error" role="alert">Error al cargar: {error.message}</p>}
      {data && data.length === 0 && (
        <div className="empty">
          <p>{search ? `No hay resultados para “${search}”.` : 'Aún no hay publicaciones.'}</p>
          <Link className="btn" to="/crear">Publicar la primera</Link>
        </div>
      )}
      <div className="grid">{data?.map((t) => <TierListCard key={t.id_tierlist} tierlist={t} />)}</div>
    </div>
  )
}
