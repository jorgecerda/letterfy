import { useState, useEffect, useCallback } from 'react'
import { Music, ArrowRight, ArrowLeft, AlertCircle, Power } from 'lucide-react'
import { fetchLetterboxdRSS } from './utils/letterboxd'
import { loginToSpotify, getTokenFromCode, getStoredToken, logoutFromSpotify, followPlaylist } from './utils/spotify'
import AccordionItem from './components/AccordionItem'
import PreviewModal from './components/PreviewModal'
import Ripple from './components/Ripple'
import './App.css'

const popularUsers = [
  'karsten',
  'mscorsese',
  'girlactress',
  'itscharlibb',
  'tedsmovies',
  'seanbaker',
  'francisfcoppola',
  'jimmycthatsme',
  'edgarwright',
  'davidehrlich',
  'demiadejuyigbe',
  'silentdawn',
  'zoerosebryant',
  'blankcheck',
  'scruffy',
  'hoops',
  'lucy',
  'jokerswild',
  'kyleharris'
]

function App() {
  const [searchHistory, setSearchHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('letterboxd_search_history') || '[]')
    } catch {
      return []
    }
  })
  const [username, setUsername] = useState(() => {
    try {
      const history = JSON.parse(localStorage.getItem('letterboxd_search_history') || '[]')
      return history.length > 0 ? history[0] : ''
    } catch {
      return ''
    }
  })
  const [spotifyToken, setSpotifyToken] = useState(null)
  const [loading, setLoading] = useState(false)
  const [movies, setMovies] = useState([])
  const [error, setError] = useState(null)
  const [savedPlaylists, setSavedPlaylists] = useState(() => {
    try {
      const saved = localStorage.getItem('spotify_saved_playlist_ids')
      return saved ? new Set(JSON.parse(saved)) : new Set()
    } catch {
      return new Set()
    }
  })
  const [expandedMovieTitle, setExpandedMovieTitle] = useState(null)
  const [demoUser] = useState(() => popularUsers[Math.floor(Math.random() * popularUsers.length)])
  const [previewPlaylistId, setPreviewPlaylistId] = useState(null)

  const addToHistory = (user) => {
    const cleanedUser = user.trim().toLowerCase()
    if (!cleanedUser) return

    setSearchHistory(prev => {
      const filtered = prev.filter(u => u.toLowerCase() !== cleanedUser)
      const updated = [cleanedUser, ...filtered].slice(0, 3)
      localStorage.setItem('letterboxd_search_history', JSON.stringify(updated))
      return updated
    })
  }

  const clearHistory = () => {
    setSearchHistory([])
    localStorage.removeItem('letterboxd_search_history')
  }

  // Persist followed/saved playlist IDs locally to preserve UI state across reloads
  useEffect(() => {
    try {
      localStorage.setItem('spotify_saved_playlist_ids', JSON.stringify(Array.from(savedPlaylists)))
    } catch (e) {
      console.error('Failed to save playlist IDs to localStorage:', e)
    }
  }, [savedPlaylists])

  // Initialize restoring state synchronously to avoid flashing the home page
  const [isRestoring, setIsRestoring] = useState(() => {
    const urlParams = new URLSearchParams(window.location.search)
    const code = urlParams.get('code')
    const savedUsername = window.localStorage.getItem('restore_letterboxd_username')
    return !!(code || savedUsername)
  })

  // Debug log on start to help identify config mismatches
  useEffect(() => {
    if (import.meta.env.DEV) {
      const clientId = import.meta.env.VITE_SPOTIFY_CLIENT_ID
      const redirectUri = window.location.origin + '/'
      console.log('=== Letterfy Config Info ===')
      console.log('Vite Mode:', import.meta.env.MODE)
      console.log('Spotify Client ID:', clientId ? `${clientId.substring(0, 4)}...${clientId.substring(clientId.length - 4)}` : 'MISSING')
      console.log('Spotify Redirect URI:', redirectUri)
      console.log('============================')
    }
  }, [])

  // Check for Spotify token on load
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search)
    const code = urlParams.get('code')

    const initializeToken = async () => {
      try {
        let token
        if (code) {
          token = await getTokenFromCode(code)
          window.history.replaceState({}, document.title, window.location.pathname)
        } else {
          token = getStoredToken()
        }

        if (token) {
          setSpotifyToken(token)

          // Restore username and expanded movie if they were stored prior to login redirect
          const savedUsername = window.localStorage.getItem('restore_letterboxd_username')
          const savedMovieTitle = window.localStorage.getItem('restore_active_movie_title')

          if (savedUsername) {
            setUsername(savedUsername)
            setLoading(true)
            setError(null)
            try {
              const items = await fetchLetterboxdRSS(savedUsername)
              if (items.length === 0) {
                setError(`No activity found for "${savedUsername}". Make sure the profile is public and the username is correct.`)
              } else {
                setMovies(items)
                addToHistory(savedUsername)
                if (savedMovieTitle) {
                  setExpandedMovieTitle(savedMovieTitle)
                }
              }
            } catch (err) {
              console.error('Auto-restore failed:', err)
            } finally {
              setLoading(false)
              window.localStorage.removeItem('restore_letterboxd_username')
              window.localStorage.removeItem('restore_active_movie_title')
            }
          }
        }
      } catch (err) {
        setError('Spotify authentication failed. Please try connecting your account again.')
        console.error('Token initialization failed:', err)
      } finally {
        setIsRestoring(false)
      }
    }

    initializeToken()
  }, [])

  const handleConnect = async (e) => {
    e.preventDefault()
    if (!username.trim()) return
    setLoading(true)
    setError(null)
    setMovies([])
    setExpandedMovieTitle(null)
    try {
      const items = await fetchLetterboxdRSS(username.trim())
      if (items.length === 0) {
        setError(`No activity found for "${username}". Make sure the profile is public and the username is correct.`)
      } else {
        setMovies(items)
        addToHistory(username)
      }
    } catch {
      setError(`Could not find a Letterboxd account for "${username}". Please check the username and try again.`)
    } finally {
      setLoading(false)
    }
  }

  const handleDemoClick = async (demoUsername) => {
    setUsername(demoUsername)
    setLoading(true)
    setError(null)
    setMovies([])
    setExpandedMovieTitle(null)
    try {
      const items = await fetchLetterboxdRSS(demoUsername)
      if (items.length === 0) {
        setError(`No activity found for "${demoUsername}". Make sure the profile is public and the username is correct.`)
      } else {
        setMovies(items)
        addToHistory(demoUsername)
      }
    } catch {
      setError(`Could not find a Letterboxd account for "${demoUsername}". Please try again.`)
    } finally {
      setLoading(false)
    }
  }

  const handleSavePlaylist = useCallback(async (playlistId) => {
    if (savedPlaylists.has(playlistId)) {
      setSavedPlaylists(prev => {
        const next = new Set(prev)
        next.delete(playlistId)
        return next
      })
      return
    }

    try {
      await followPlaylist(spotifyToken, playlistId)
      setSavedPlaylists(prev => new Set(prev).add(playlistId))
    } catch {
      alert('Failed to save playlist.')
    }
  }, [spotifyToken, savedPlaylists])

  const handleDisconnect = () => {
    logoutFromSpotify()
    setSpotifyToken(null)
    setSavedPlaylists(new Set())
  }

  const handleResetView = () => {
    setMovies([])
    setError(null)
    setExpandedMovieTitle(null)
  }

  if (isRestoring) {
    return (
      <div className="app-container">
        <div className="restore-loading-container">
          <div className="restore-loading-card">
            <div className="restore-loading-icon">
              <Music size={24} aria-hidden="true" />
            </div>
            <div>
              <h1 className="restore-loading-title">Connecting Spotify</h1>
              <p className="restore-loading-subtitle">
                Restoring your cinema diary and syncing playlists...
              </p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="app-container">
        <header className="site-header">
          <div className="container">
            <nav className="navbar" aria-label="Primary">
              <button
                type="button"
                className="logo-btn"
                onClick={handleResetView}
                disabled={movies.length === 0}
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" fill="none" width="24" height="24" aria-hidden="true">
                  <path d="M 80,284 A 176,176 0 0,1 432,284" stroke="var(--accent-signal)" strokeWidth="44" strokeLinecap="round" />
                  <rect x="44" y="254" width="72" height="150" rx="36" fill="var(--accent-signal)" />
                  <rect x="396" y="254" width="72" height="150" rx="36" fill="var(--accent-signal)" />
                </svg>
                <span>Letterfy</span>
              </button>

              {!spotifyToken ? (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => loginToSpotify(username, expandedMovieTitle)}
                >
                  <Music size={16} aria-hidden="true" />
                  Login with Spotify
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-secondary spotify-status-btn"
                  onClick={handleDisconnect}
                  title="Click to disconnect Spotify"
                >
                  <span className="status-dot" aria-hidden="true" />
                  <span>Spotify Connected</span>
                  <Power size={15} aria-hidden="true" />
                </button>
              )}
            </nav>
          </div>
        </header>

        <main className="main-stage">
          {movies.length === 0 && <Ripple />}
          <div className="container main-stage-inner">
            {movies.length === 0 ? (
              <section className="landing-layout" aria-label="Connect Letterboxd diary">
                <div className="landing-copy">
                  <h1 className="hero-title">
                    Soundtrack your{' '}
                    <span className="hero-title-accent">cinema experience.</span>
                  </h1>

                  <p className="hero-subtitle">
                    Connect your{' '}
                    <span className="inline-brand">
                      <svg
                        className="inline-brand-icon"
                        viewBox="0 0 36 14"
                        width="22"
                        height="9"
                        fill="none"
                        aria-hidden="true"
                      >
                        <circle cx="6" cy="7" r="5.5" fill="#ff8000" />
                        <circle cx="18" cy="7" r="5.5" fill="#00e054" />
                        <circle cx="30" cy="7" r="5.5" fill="#40bcf4" />
                      </svg>
                      Letterboxd
                    </span>{' '}
                    diary to discover, preview, and save{' '}
                    <span className="inline-brand">
                      <svg
                        className="inline-brand-icon"
                        viewBox="0 0 24 24"
                        width="15"
                        height="15"
                        fill="none"
                        aria-hidden="true"
                      >
                        <circle cx="12" cy="12" r="11" fill="#1ed760" />
                        <path
                          d="M7.2 9.7c3.1-.9 6.8-.7 9.7.9M7.9 12.7c2.6-.7 5.6-.5 8 .8M8.7 15.5c2-.5 4.3-.4 6.2.6"
                          stroke="#07120a"
                          strokeWidth="1.8"
                          strokeLinecap="round"
                        />
                      </svg>
                      Spotify
                    </span>{' '}
                    soundtracks and playlists based on the films you watch.
                  </p>
                </div>

                <div className="action-module">
                  <div className="action-module-header">
                    <h2 className="action-module-title">Load Film Diary</h2>
                  </div>

                  <form className="connect-form" onSubmit={handleConnect}>
                    <div className="field-group">
                      <label htmlFor="letterboxd-username" className="field-label">
                        Letterboxd username
                      </label>
                      <input
                        id="letterboxd-username"
                        type="text"
                        className="input-field"
                        placeholder="e.g. karsten"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        autoComplete="username"
                        spellCheck="false"
                        required
                      />
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
                      {loading ? 'Fetching Diary...' : 'Get Started'}
                      {!loading && <ArrowRight size={17} aria-hidden="true" />}
                    </button>
                  </form>

                  {searchHistory.length === 0 ? (
                    <div className="profile-shortcuts">
                      <span>No account? Try</span>
                      <button
                        type="button"
                        className="shortcut-chip"
                        onClick={() => handleDemoClick(demoUser)}
                      >
                        {demoUser}
                      </button>
                    </div>
                  ) : (
                    <div className="profile-shortcuts">
                      <span>Recent:</span>
                      {searchHistory.map((user) => (
                        <button
                          key={user}
                          type="button"
                          className="shortcut-chip"
                          onClick={() => handleDemoClick(user)}
                        >
                          {user}
                        </button>
                      ))}
                      <button
                        type="button"
                        className="clear-link"
                        onClick={clearHistory}
                        title="Clear search history"
                      >
                        Clear
                      </button>
                    </div>
                  )}

                  {error && (
                    <div className="error-banner" role="alert">
                      <AlertCircle size={17} style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                      <span>{error}</span>
                    </div>
                  )}
                </div>
              </section>
            ) : (
              <section className="diary-section" aria-labelledby="diary-heading">
                <div className="diary-header">
                  <div className="diary-title-group">
                    <button
                      type="button"
                      className="diary-back-btn"
                      onClick={handleResetView}
                    >
                      <ArrowLeft size={15} aria-hidden="true" />
                      Switch profile
                    </button>
                    <h1 id="diary-heading" className="diary-heading">
                      Recent Watches — <span className="diary-username">{username}</span>
                    </h1>
                  </div>
                  <div className="diary-meta">
                    <span className="diary-count mono-data">
                      {movies.length} {movies.length === 1 ? 'film' : 'films'}
                    </span>
                    <span>Select a film to discover playlists</span>
                  </div>
                </div>

                <div className="diary-list">
                  {movies.map((movie, idx) => (
                    <AccordionItem
                      key={`${movie.title}-${idx}`}
                      index={idx + 1}
                      movie={movie}
                      username={username}
                      spotifyToken={spotifyToken}
                      savedPlaylists={savedPlaylists}
                      onSave={handleSavePlaylist}
                      isOpen={expandedMovieTitle === movie.title}
                      onToggle={() => setExpandedMovieTitle(expandedMovieTitle === movie.title ? null : movie.title)}
                      onPreview={setPreviewPlaylistId}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        </main>

        <footer className="site-footer">
          <div className="container footer-inner">
            <a
              href="https://github.com/jorgecerda/letterfy"
              target="_blank"
              rel="noreferrer"
              className="footer-link"
            >
              github
            </a>
            <span className="footer-sep" aria-hidden="true">|</span>
            <span>
              made by{' '}
              <a
                href="https://crda.dev"
                target="_blank"
                rel="noreferrer"
                className="footer-link"
              >
                crd△
              </a>
            </span>
          </div>
        </footer>
      </div>

      {previewPlaylistId && (
        <PreviewModal
          playlistId={previewPlaylistId}
          onClose={() => setPreviewPlaylistId(null)}
        />
      )}
    </>
  )
}

export default App
