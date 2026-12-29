import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="hero">
      <h1>Page introuvable</h1>
      <p>That page doesn't exist.</p>
      <Link className="button" to="/">
        Back to the roadmap
      </Link>
    </section>
  )
}
