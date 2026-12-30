import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Car, LogIn, MapPin, Rotate3d, ShieldCheck, Star, Users, Wallet } from 'lucide-react'
import { Carousel } from '@/components/login/carousel'
import type { CarModel } from '@/components/login/CarViewer'
import { Logo } from '@/components/app/Layout'
import { useAuth } from '@/lib/auth'
import { ThemeToggle } from '@/lib/theme'
import '@/components/login/login.css'

// three.js comes along with the viewer, so neither is downloaded before a car is opened.
const CarViewer = lazy(() => import('@/components/login/CarViewer'))

const GOLF: CarModel = {
  url: '/models/golf-r.glb',
  title: 'Volkswagen Golf R',
  credit: {
    title: '2019 Volkswagen Golf R',
    source: 'https://sketchfab.com/3d-models/2019-volkswagen-golf-r-ae63f9a1b236480588bd2e8dcce7b7b2',
    author: 'Ddiaz Design',
    authorUrl: 'https://sketchfab.com/ddiaz-design',
    license: 'CC BY-NC-SA 4.0',
    licenseUrl: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
  },
}

/** The cars (public/cars/<id>.webp and <id>-blur.webp) and the UniRide colour of the page behind each. A car with a `model` opens in 3D. */
const CARS: { id: string; name: string; color: string; model?: CarModel }[] = [
  { id: 'golf', name: 'Volkswagen Golf R', color: '#0284c7', model: GOLF },
  { id: 'bmw', name: 'BMW sedan', color: '#c026d3' },
  { id: 'cla', name: 'Mercedes CLA', color: '#4f46e5' },
]
// Twice around, so that a car leaving on one side never has to jump to the other while visible.
const ROW = [...CARS, ...CARS]

const INFO = [
  { icon: <MapPin />, label: 'Find a ride', value: 'Trips to campus' },
  { icon: <Users />, label: 'Share the cost', value: 'Pay per seat' },
  { icon: <Wallet />, label: 'Pay your way', value: 'Card, cash, wallet' },
  { icon: <Star />, label: 'Rate drivers', value: 'After every ride' },
  { icon: <ShieldCheck />, label: 'Demo admin', value: 'admin / admin123', code: true },
  { icon: <Car />, label: 'Demo user', value: 'chahine / chahine123', code: true },
]

const VERSION: string | undefined = import.meta.env.VITE_APP_VERSION

export function LoginPage() {
  const { login, error } = useAuth()
  const root = useRef<HTMLElement>(null)
  const carousel = useRef<Carousel | null>(null)
  const [loaded, setLoaded] = useState(false)
  const [announced, setAnnounced] = useState('')
  const [opened, setOpened] = useState<number | null>(null)

  useEffect(() => {
    const el = root.current!
    const c = new Carousel(el, {
      colors: CARS.map((car) => car.color),
      onSettle: (i, byVisitor) => byVisitor && setAnnounced(CARS[i].name),
      onPress: (i) => CARS[i].model && setOpened(i),
    })
    carousel.current = c
    let gone = false
    const images = [...el.querySelectorAll<HTMLImageElement>('[data-car] img')]
    // A picture that fails to load must not keep the others hidden.
    void Promise.allSettled(images.map((img) => img.decode())).then(() => {
      if (gone) return
      setLoaded(true)
      c.start()
    })
    return () => {
      gone = true
      c.destroy()
    }
  }, [])

  useEffect(() => carousel.current?.hold(opened !== null), [opened])
  const shown = opened === null ? undefined : CARS[opened]

  return (
    <main ref={root} className="login" aria-label="Sign in to UniRide">
      <div className="login-rooms" aria-hidden>
        {CARS.map((car) => (
          <div key={car.id} data-room className="login-room" />
        ))}
        <div className="login-dots" />
      </div>

      <h1 className="login-word">
        <span className="sr-only">UniRide carpool: your ride to campus, shared</span>
        <span aria-hidden data-part="word">CARPOOL</span>
      </h1>

      <div className="login-cars" data-loaded={loaded || undefined} aria-hidden>
        {ROW.map((car, i) => (
          <div key={i} data-car className="login-car">
            <img src={`/cars/${car.id}-blur.webp`} alt="" draggable={false} />
            <img src={`/cars/${car.id}.webp`} alt="" draggable={false} />
          </div>
        ))}
      </div>

      <div data-part="surface" className="login-surface" aria-hidden />

      <header className="login-nav">
        <div className="login-brand">
          <Logo />
          <span>UniRide</span>
        </div>
        {/* The top of the page is always a deep colour, so the switch keeps its dark look. */}
        <div className="dark">
          <ThemeToggle />
        </div>
      </header>

      <button type="button" className="login-arrow" data-side="left" aria-label="Previous car" onClick={() => carousel.current?.step(-1)}>
        <ArrowLeft />
      </button>
      <button type="button" className="login-arrow" data-side="right" aria-label="Next car" onClick={() => carousel.current?.step(1)}>
        <ArrowRight />
      </button>

      {CARS.map(
        (car, i) =>
          car.model && (
            <button key={car.id} type="button" className="login-3d" data-for={i} aria-label={`See the ${car.name} in 3D`} onClick={() => setOpened(i)}>
              <Rotate3d /> 3D view
            </button>
          ),
      )}

      <section data-part="panel" className="login-panel" aria-labelledby="login-title">
        <div className="login-head">
          <div>
            <h2 id="login-title">Your ride to campus, shared.</h2>
            <p>Sign in with your university account.{VERSION && ` Version ${VERSION}.`}</p>
          </div>
          {!error && (
            <button type="button" className="login-cta" onClick={login}>
              <LogIn /> Sign in with Keycloak
            </button>
          )}
        </div>
        {error && (
          <p role="alert" className="login-error">
            {error} Start it with <code>docker compose up -d keycloak</code>, then reload this page.
          </p>
        )}
        <ul>
          {INFO.map((item) => (
            <li key={item.label}>
              {item.icon}
              <div>
                <p>{item.label}</p>
                <p data-code={item.code}>{item.value}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <p className="sr-only" aria-live="polite">
        {announced}
      </p>

      {shown?.model && (
        <Suspense>
          <CarViewer model={shown.model} color={shown.color} onClose={() => setOpened(null)} />
        </Suspense>
      )}
    </main>
  )
}
