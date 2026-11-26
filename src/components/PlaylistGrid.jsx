import { useState, useEffect, useRef } from 'react'
import { Music, ExternalLink, Play, Check } from 'lucide-react'
import { searchSpotifyPlaylists, loginToSpotify } from '../utils/spotify'

export default function PlaylistGrid({ movie, username, spotifyToken, savedPlaylists, onSave, isOpen, headerRef, onPreview }) {
  const [playlists, setPlaylists] = useState(null) // null = not fetched yet
  const loading = Boolean(spotifyToken && isOpen && playlists === null)
  const openTimeRef = useRef(0)

  // Track the timestamp when this accordion was expanded
  useEffect(() => {
    if (isOpen) {
      openTimeRef.current = Date.now()
    } else {
      openTimeRef.current = 0
    }
  }, [isOpen])

  useEffect(() => {
    if (!spotifyToken || !isOpen || playlists !== null) return
    let cancelled = false
    searchSpotifyPlaylists(spotifyToken, movie.searchTitle)
      .then(results => {
        if (!cancelled) setPlaylists(results)
      })
      .catch(() => {
        if (!cancelled) setPlaylists([])
      })
    return () => {
      cancelled = true
    }
  }, [movie.searchTitle, spotifyToken, isOpen, playlists])

  // Coordinated scroll: scroll only when the transition has finished and playlists are rendered
  useEffect(() => {
    if (isOpen && playlists !== null && !loading && spotifyToken && headerRef) {
      const elapsed = Date.now() - openTimeRef.current
      const delay = Math.max(300 - elapsed, 100)

      const timer = setTimeout(() => {
        if (headerRef.current) {
          headerRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
      }, delay)
      return () => clearTimeout(timer)
    }
  }, [isOpen, playlists, loading, spotifyToken, headerRef])

  if (!spotifyToken) {
    return (
      <div className="connect-prompt">
        {movie.posterUrl && (
          <img
            src={movie.posterUrl}
            alt={movie.title}
            className="connect-prompt-poster"
          />
        )}
        <div className="connect-prompt-body">
          <p className="connect-prompt-text">
            Connect Spotify to search soundtracks and playlists for <strong>{movie.title}</strong>.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => loginToSpotify(username, movie.title)}
          >
            <Music size={16} aria-hidden="true" />
            Connect Spotify
          </button>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="skeleton-grid" aria-busy="true" aria-label="Searching Spotify playlists">
        {[0, 1, 2].map((slot) => (
          <div key={slot} className="skeleton-card">
            <div className="skeleton-box skeleton-square" />
            <div className="skeleton-box skeleton-line" />
            <div className="skeleton-box skeleton-line-short" />
          </div>
        ))}
      </div>
    )
  }

  if (!playlists || playlists.length === 0) {
    return (
      <p className="empty-state-msg">
        No Spotify playlists found for this title.
      </p>
    )
  }

  return (
    <div className="playlist-grid">
      {playlists.filter(p => p != null).map(playlist => {
        const isSaved = savedPlaylists.has(playlist.id)
        return (
          <div key={playlist.id} className="playlist-item">
            <button
              type="button"
              className="playlist-cover-btn"
              onClick={() => onPreview(playlist.id)}
              aria-label={`Preview ${playlist.name}`}
            >
              {playlist.images && playlist.images.length > 0 ? (
                <img
                  src={playlist.images[0]?.url}
                  alt={playlist.name}
                  loading="lazy"
                  className="playlist-cover-img"
                />
              ) : (
                <div className="playlist-cover-fallback">
                  <Music size={32} aria-hidden="true" />
                </div>
              )}
              <span className="playlist-cover-overlay" aria-hidden="true">
                <span className="playlist-play-badge">
                  <Play size={18} fill="currentColor" style={{ marginLeft: '2px' }} />
                </span>
              </span>
            </button>

            <div className="playlist-meta">
              <h3 className="playlist-name">{playlist.name}</h3>
              <p className="playlist-owner">
                By {playlist.owner?.display_name || 'Spotify'}
              </p>
            </div>

            <div className="playlist-actions">
              <button
                type="button"
                className="btn btn-secondary btn-compact"
                onClick={() => onPreview(playlist.id)}
              >
                Preview
              </button>
              <button
                type="button"
                className={`btn btn-compact ${isSaved ? 'btn-saved' : 'btn-primary'}`}
                onClick={() => onSave(playlist.id)}
                title={isSaved ? 'Click to remove from saved playlists' : 'Save playlist'}
              >
                {isSaved ? (
                  <>
                    <Check size={14} aria-hidden="true" />
                    Saved
                  </>
                ) : (
                  'Save'
                )}
              </button>
              <a
                href={playlist.external_urls?.spotify}
                target="_blank"
                rel="noreferrer"
                className="btn btn-secondary btn-icon"
                aria-label={`Open ${playlist.name} on Spotify`}
                title="Open on Spotify"
              >
                <ExternalLink size={15} aria-hidden="true" />
              </a>
            </div>
          </div>
        )
      })}
    </div>
  )
}
