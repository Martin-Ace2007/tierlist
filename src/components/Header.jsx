import { useState } from 'react'
import { NavLink, Link } from 'react-router-dom'

export default function Header() {
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)
  return (
    <header className="header">
      <div className="wrap header-in">
        <Link to="/" className="logo" onClick={close} aria-label="TierList, ir al inicio">
          <span className="logo-bars" aria-hidden="true"><i /><i /><i /></span>TierList
        </Link>
        <button className="menu-btn" aria-expanded={open} aria-controls="nav" onClick={() => setOpen(!open)}>Menú</button>
        <nav id="nav" className={open ? 'nav open' : 'nav'}>
          <NavLink to="/" end onClick={close}>Inicio</NavLink>
          <NavLink to="/explorar" onClick={close}>Explorar</NavLink>
          <NavLink to="/crear" className="btn small" onClick={close}>Crear Tier List</NavLink>
        </nav>
      </div>
    </header>
  )
}
