import { useEffect, useRef } from 'react'
import { X } from 'lucide-react'

export default function PreviewModal({ playlistId, onClose }) {
  const dialogRef = useRef(null)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return

    if (!dialog.open) {
      dialog.showModal()
    }

    const handleClose = () => {
      onClose()
    }

    dialog.addEventListener('close', handleClose)

    // Light-dismiss fallback for browsers without <dialog closedby="any"> (e.g. Safari)
    let cleanupOutside = null
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      let pressedOutside = false
      const isOutside = (e) => {
        const r = dialog.getBoundingClientRect()
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
      }
      const handlePointerDown = (e) => {
        pressedOutside = isOutside(e)
      }
      const handlePointerUp = (e) => {
        if (pressedOutside && isOutside(e)) {
          dialog.close()
        }
      }
      dialog.addEventListener('pointerdown', handlePointerDown)
      dialog.addEventListener('pointerup', handlePointerUp)
      cleanupOutside = () => {
        dialog.removeEventListener('pointerdown', handlePointerDown)
        dialog.removeEventListener('pointerup', handlePointerUp)
      }
    }

    return () => {
      dialog.removeEventListener('close', handleClose)
      if (cleanupOutside) cleanupOutside()
      if (dialog.open) dialog.close()
    }
  }, [onClose])

  return (
    <dialog
      ref={dialogRef}
      className="preview-dialog"
      closedby="any"
      aria-labelledby="preview-dialog-title"
    >
      <div className="preview-dialog-header">
        <h1 id="preview-dialog-title" className="preview-dialog-title mono-data">
          Spotify Preview
        </h1>
        <button
          type="button"
          className="preview-close-btn"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close preview"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>
      <div className="preview-embed-body">
        <div className="spotify-embed-wrapper">
          <iframe
            src={`https://open.spotify.com/embed/playlist/${playlistId}?utm_source=generator`}
            title="Spotify playlist player"
            height="380"
            allowFullScreen
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="lazy"
          />
        </div>
      </div>
    </dialog>
  )
}
