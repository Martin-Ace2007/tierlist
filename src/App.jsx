import { Routes, Route, Link } from 'react-router-dom'
import Header from './components/Header.jsx'
import Footer from './components/Footer.jsx'
import Home from './pages/Home.jsx'
import Explorer from './pages/Explorer.jsx'
import TierListPage from './pages/TierListPage.jsx'
import Creator from './pages/Creator.jsx'

export default function App() {
  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/explorar" element={<Explorer />} />
          <Route path="/tierlist/:id" element={<TierListPage />} />
          <Route path="/crear" element={<Creator />} />
          <Route path="*" element={<div className="wrap empty"><h1>Página no encontrada</h1><Link className="btn" to="/">Volver al inicio</Link></div>} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}
