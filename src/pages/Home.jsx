import { Link } from 'react-router-dom'
import TierListCard from '../components/TierListCard.jsx'
import { listTierLists } from '../features/tierlists/tierlistService'
import { useAsync } from '../hooks/useAsync'

export default function Home() {
  const { loading, data, error } = useAsync(() => listTierLists({ destacadas: true, limit: 5 }), [])
  return (
    <>
      <section className="hero">
        <div className="wrap hero-in">
          <div>
            <h1>Ordena lo que te gusta, de la S a la D.</h1>
            <p>Crea tu Tier List, publícala y deja que otros la prueben. Cada visita trabaja sobre una copia temporal: mueve todo lo que quieras, el original no cambia.</p>
            <div className="row">
              <Link className="btn" to="/crear">Crear mi Tier List</Link>
              <Link className="btn ghost" to="/explorar">Explorar el catálogo</Link>
            </div>
          </div>
          <div className="mini" aria-hidden="true">
            {[['S', '#ff5a5f', 'Pizza'], ['A', '#ff9f43', 'Sushi'], ['B', '#ffd93d', 'Tacos'], ['C', '#6bcb77', ''], ['D', '#4d96ff', '']].map(([l, c, t]) => (
              <div key={l}><b style={{ background: c }}>{l}</b><span>{t && <em>{t}</em>}</span></div>
            ))}
          </div>
        </div>
      </section>
      <section className="wrap section">
        <h2>Tier Lists para empezar</h2>
        {loading && <p className="muted">Cargando…</p>}
        {error && <p className="error" role="alert">No se pudieron cargar las Tier Lists: {error.message}</p>}
        {data && data.length === 0 && <p className="muted">Todavía no hay Tier Lists iniciales. Ejecuta supabase/schema.sql.</p>}
        <div className="grid">{data?.map((t) => <TierListCard key={t.id_tierlist} tierlist={t} />)}</div>
      </section>
    </>
  )
}
