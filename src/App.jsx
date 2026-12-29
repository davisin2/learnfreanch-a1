import { useEffect } from 'react'
import { Link, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import './App.css'
import { useTheme } from './lib/theme.js'
import Exam from './pages/Exam.jsx'
import Home from './pages/Home.jsx'
import Lesson from './pages/Lesson.jsx'
import NotFound from './pages/NotFound.jsx'
import Search from './pages/Search.jsx'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function SearchBox() {
  const navigate = useNavigate()
  const onSubmit = (e) => {
    e.preventDefault()
    const q = new FormData(e.currentTarget).get('q').toString().trim()
    navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/search')
  }
  return (
    <form className="search-box" role="search" onSubmit={onSubmit}>
      <input name="q" type="search" placeholder="Search lessons…" aria-label="Search lessons" />
    </form>
  )
}

export default function App() {
  const [theme, toggleTheme] = useTheme()

  return (
    <>
      <ScrollToTop />
      <header className="site-header">
        <Link to="/" className="brand">
          <span aria-hidden="true">🇫🇷</span> Learn French A1
        </Link>
        <nav className="nav">
          <NavLink to="/" end>
            Roadmap
          </NavLink>
          <NavLink to="/exam">Examen</NavLink>
          <NavLink to="/search">Search</NavLink>
        </nav>
        <SearchBox />
        <button
          className="icon-button"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>
      </header>

      <main className="container">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/lesson/:id" element={<Lesson />} />
          <Route path="/search" element={<Search />} />
          <Route path="/exam" element={<Exam />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <footer className="site-footer">Bon courage ! · French A1 course notes</footer>
    </>
  )
}
