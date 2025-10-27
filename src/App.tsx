import React, { useState } from 'react'
import type { BookDoc, OpenLibraryResponse } from './types'
import './style.css'

const PAGE_SIZE = 20

export default function App(): JSX.Element {
  const [query, setQuery] = useState<string>('')
  const [books, setBooks] = useState<BookDoc[]>([])
  const [loading, setLoading] = useState<boolean>(false)
  const [error, setError] = useState<string>('')
  const [page, setPage] = useState<number>(1)
  const [numFound, setNumFound] = useState<number>(0)

  async function searchBooks(e?: React.FormEvent) {
    if (e) e.preventDefault()
    const trimmed = query.trim()
    if (!trimmed) {
      setError('Please enter a book title to search.')
      setBooks([])
      setNumFound(0)
      return
    }

    setError('')
    setLoading(true)
    setBooks([])
    setPage(1)

    try {
      const url = `https://openlibrary.org/search.json?title=${encodeURIComponent(trimmed)}&limit=100`
      const res = await fetch(url)
      if (!res.ok) throw new Error(`API error: ${res.status}`)
      const data: OpenLibraryResponse = await res.json()
      setNumFound(data.numFound ?? (data.docs ? data.docs.length : 0))
      setBooks(data.docs ?? [])
      if (!data.docs || data.docs.length === 0) setError('No results found.')
    } catch (err) {
      console.error(err)
      setError('Failed to fetch results. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const startIndex = (page - 1) * PAGE_SIZE
  const pagedBooks = books.slice(startIndex, startIndex + PAGE_SIZE)
  const totalPages = Math.max(1, Math.ceil(books.length / PAGE_SIZE))

  return (
    <div className="app">
      <div className="gradient-fog gradient-fog-1"></div>
      <div className="gradient-fog gradient-fog-2"></div>
      
      <header className="header">
        <h1 className="title">Book Finder</h1>
        <p className="subtitle">Search books by title using Open Library API</p>
      </header>

      <main className="container">
        <form className="search-form" onSubmit={searchBooks}>
          <input
            className="input"
            aria-label="Search books by title"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter book title (e.g. The Great Gatsby)"
          />
          <button type="submit" className="btn">Search</button>
        </form>

        {loading && <div className="center">Loading...</div>}
        {error && !loading && <div className="error">{error}</div>}

        {!loading && books.length > 0 && (
          <>
            <div className="results-info">
              Showing {startIndex + 1} - {Math.min(startIndex + PAGE_SIZE, books.length)} of {books.length} results (API: {numFound})
            </div>

            <div className="grid">
              {pagedBooks.map((b, idx) => {
                const coverId = b.cover_i
                const coverUrl = coverId
                  ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`
                  : '/no-cover.png'
                const title = b.title ?? 'Untitled'
                const authors = b.author_name ? b.author_name.join(', ') : 'Unknown'
                const year = b.first_publish_year ?? '—'
                const key = b.key ?? `${title}-${idx}`
                return (
                  <article className="card" key={key}>
                    <img 
                      src={coverUrl} 
                      alt={`${title} cover`} 
                      onError={(e) => ((e.target as HTMLImageElement).src = '/no-cover.png')} 
                    />
                    <div className="card-body">
                      <h3 title={title}>{title}</h3>
                      <p className="muted">{authors}</p>
                      <p className="muted">First published: {year}</p>
                      {b.key && (
                        <a className="link" href={`https://openlibrary.org${b.key}`} target="_blank" rel="noreferrer">
                          View on OpenLibrary
                        </a>
                      )}
                    </div>
                  </article>
                )
              })}
            </div>

            <div className="pagination">
              <button 
                className="btn" 
                onClick={() => setPage((p) => Math.max(1, p - 1))} 
                disabled={page === 1}
              >
                Prev
              </button>
              <span className="page-info">Page {page} / {totalPages}</span>
              <button 
                className="btn" 
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))} 
                disabled={page === totalPages}
              >
                Next
              </button>
            </div>
          </>
        )}

        {!loading && books.length === 0 && !error && (
          <div className="center muted">Try searching for a book (e.g. "Dune", "Clean Code")</div>
        )}
      </main>

      <footer className="footer">
        <small>Candidate ID: <strong>Naukri1025</strong> — App uses OpenLibrary API (no auth required)</small>
      </footer>
    </div>
  )
}