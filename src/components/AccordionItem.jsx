import { useEffect, useRef } from 'react'
import { ChevronDown, Film } from 'lucide-react'
import PlaylistGrid from './PlaylistGrid'

function splitTitleAndYear(fullTitle) {
  const match = fullTitle.match(/^(.*)\s\((\d{4})\)$/)
  if (!match) return { name: fullTitle, year: null }
  return { name: match[1], year: match[2] }
}

export default function AccordionItem({ index, movie, username, spotifyToken, savedPlaylists, onSave, isOpen, onToggle, onPreview }) {
  const headerRef = useRef(null)
  const { name, year } = splitTitleAndYear(movie.title)
  const trackIndex = String(index).padStart(2, '0')

  useEffect(() => {
    // Only scroll directly from AccordionItem if NOT connected to Spotify.
    // If connected to Spotify, PlaylistGrid coordinates the scroll after loading content.
    if (isOpen && !spotifyToken) {
      const timer = setTimeout(() => {
        if (headerRef.current) {
          headerRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      }, 300)
      return () => clearTimeout(timer)
    }
  }, [isOpen, spotifyToken])

  return (
    <article className={`diary-row ${isOpen ? 'is-open' : ''}`}>
      <h2 className="diary-row-heading">
        <button
          ref={headerRef}
          type="button"
          className="diary-trigger"
          aria-expanded={isOpen}
          onClick={onToggle}
        >
          <span className="diary-index mono-data" aria-hidden="true">
            {trackIndex}
          </span>

          {movie.posterUrl ? (
            <img
              src={movie.posterUrl}
              alt=""
              loading="lazy"
              className="diary-thumb"
            />
          ) : (
            <span className="diary-thumb-placeholder" aria-hidden="true">
              <Film size={15} />
            </span>
          )}

          <span className="diary-film-info">
            <span className="diary-film-title">{name}</span>
            {year && <span className="diary-film-year mono-data">{year}</span>}
          </span>

          <span className="diary-action-cue">
            <span className="diary-action-label">{isOpen ? 'Close' : 'Playlists'}</span>
            <ChevronDown size={16} className="diary-chevron" aria-hidden="true" />
          </span>
        </button>
      </h2>

      <div className={`accordion-content ${isOpen ? 'expanded' : ''}`}>
        <div>
          <div className="accordion-inner">
            <PlaylistGrid
              movie={movie}
              username={username}
              spotifyToken={spotifyToken}
              savedPlaylists={savedPlaylists}
              onSave={onSave}
              isOpen={isOpen}
              headerRef={headerRef}
              onPreview={onPreview}
            />
          </div>
        </div>
      </div>
    </article>
  )
}
