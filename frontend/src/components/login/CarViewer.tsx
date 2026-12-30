import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Rotate3d, X } from 'lucide-react'
import { openCarScene, type CarScene } from './car-scene'
import './car-viewer.css'

export interface CarModel {
  url: string
  title: string
  /** Shown under the car. The licence of a downloaded model usually asks for it. */
  credit: { title: string; source: string; author: string; authorUrl: string; license: string; licenseUrl: string }
}

/** The 3D view of a car, over the whole sign-in page. Loaded only when it is opened (three.js is large). */
export default function CarViewer({ model, color, onClose }: { model: CarModel; color: string; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const scene = useRef<CarScene | null>(null)
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading')
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (!dialog.current!.open) dialog.current!.showModal()
  }, [])

  useEffect(() => {
    try {
      scene.current = openCarScene(canvas.current!, model.url, { progress: setProgress, ready: () => setState('ready'), error: () => setState('error') })
    } catch {
      // No WebGL on this device: report it once the effect is over.
      queueMicrotask(() => setState('error'))
    }
    return () => {
      scene.current?.destroy()
      scene.current = null
    }
  }, [model.url])

  function onKeyDown(e: KeyboardEvent) {
    const keys: Record<string, () => void> = {
      ArrowLeft: () => scene.current?.turn(-0.15, 0),
      ArrowRight: () => scene.current?.turn(0.15, 0),
      ArrowUp: () => scene.current?.turn(0, 0.08),
      ArrowDown: () => scene.current?.turn(0, -0.08),
      '+': () => scene.current?.zoom(0.9),
      '=': () => scene.current?.zoom(0.9),
      '-': () => scene.current?.zoom(1.1),
    }
    if (!keys[e.key]) return
    e.preventDefault()
    keys[e.key]()
  }

  const { credit } = model
  return (
    <dialog ref={dialog} className="car-viewer" style={{ '--room': color } as React.CSSProperties} aria-labelledby="car-viewer-title" onClose={onClose}>
      <canvas
        // A canvas keeps its WebGL context for life, so each model gets a new one.
        key={model.url}
        ref={canvas}
        data-ready={state === 'ready' || undefined}
        tabIndex={0}
        role="img"
        aria-label={`3D model of the ${model.title}. Use the arrow keys to turn it, plus and minus to zoom.`}
        onKeyDown={onKeyDown}
      />
      <h2 id="car-viewer-title">{model.title}</h2>
      <button type="button" className="car-viewer-close" aria-label="Close the 3D view" onClick={() => dialog.current?.close()}>
        <X />
      </button>
      {state === 'loading' && (
        <div className="car-viewer-status" role="status">
          <p>Loading the 3D model…</p>
          <progress value={progress} max={1} aria-label="Loading" />
        </div>
      )}
      {state === 'error' && (
        <p className="car-viewer-status" role="alert">
          The 3D model can't be shown on this device.
        </p>
      )}
      <footer>
        {state === 'ready' && (
          <p className="car-viewer-hint">
            <Rotate3d /> Drag to turn, scroll or pinch to zoom
          </p>
        )}
        <p>
          <a href={credit.source} target="_blank" rel="noreferrer">{credit.title}</a> by{' '}
          <a href={credit.authorUrl} target="_blank" rel="noreferrer">{credit.author}</a>,{' '}
          <a href={credit.licenseUrl} target="_blank" rel="noreferrer">{credit.license}</a>, compressed for the web
        </p>
      </footer>
    </dialog>
  )
}
