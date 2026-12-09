import { Link } from 'react-router-dom'
import { formatDate } from '../features/tierlists/tierlistUtils'

export default function TierListCard({ tierlist: t }) {
  return (
    <Link to={`/tierlist/${t.id_tierlist}`} className="card">
      <span className="card-bars" aria-hidden="true">
        {['#ff5a5f', '#ff9f43', '#ffd93d', '#6bcb77', '#4d96ff'].map((c, i) => <i key={c} style={{ background: c, width: `${92 - i * 14}%` }} />)}
      </span>
      <h3>{t.nombre_tierlist}</h3>
      <p>{t.descripcion || 'Sin descripción.'}</p>
      <small>{t.total} elementos · {formatDate(t.fecha_creacion)}</small>
    </Link>
  )
}
