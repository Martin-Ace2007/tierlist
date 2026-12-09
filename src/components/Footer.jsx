import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="wrap footer-in">
        <p>TierList: crea rankings, publícalos y juega con ellos sin cambiar el original.</p>
        <nav aria-label="Enlaces del pie">
          <Link to="/explorar">Catálogo</Link>
          <Link to="/crear">Crear</Link>
          <a href="https://supabase.com" target="_blank" rel="noreferrer">Hecho con Supabase</a>
        </nav>
        <small>© {new Date().getFullYear()} Equipo TierList</small>
      </div>
    </footer>
  )
}
