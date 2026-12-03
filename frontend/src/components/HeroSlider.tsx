import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { HERO_SIZES, HERO_SLIDES } from '../data/cinema'
import { useReducedMotion } from '../hooks/useReducedMotion'

const AUTOPLAY_MS = 6000
const PRELOAD_AFTER_MS = 4000

export function HeroSlider() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)

  const reducedMotion = useReducedMotion()
  
  const [loaded, setLoaded] = useState<ReadonlySet<number>>(() => new Set([0]))
  
  const upcoming = (index + 1) % HERO_SLIDES.length

  useEffect(() => {
    if (paused || reducedMotion) return
    const timer = setInterval(() => setIndex((current) => (current + 1) % HERO_SLIDES.length), AUTOPLAY_MS)

    return () => clearInterval(timer)
  }, [paused, reducedMotion])

  useEffect(() => {
    const timer = setTimeout(() => setLoaded((current) => new Set(current).add(upcoming)), PRELOAD_AFTER_MS)

    return () => clearTimeout(timer)
  }, [upcoming])

  function show(slideIndex: number) {
    setLoaded((current) => new Set(current).add(slideIndex))
    setIndex(slideIndex)
  }

  return (
    <section className="hero" aria-roledescription="carousel" aria-label="Новини кінотеатру"
            onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}>
      {HERO_SLIDES.map((slide, slideIndex) => (
        <article key={slide.id} className={`hero__slide${slideIndex === index ? ' is-active' : ''}`}
                aria-roledescription="slide" aria-label={`${slideIndex + 1} з ${HERO_SLIDES.length}`}
                aria-hidden={slideIndex !== index} inert={slideIndex !== index}>
          {loaded.has(slideIndex) && (
            <img src={slide.image} srcSet={`${slide.image.replace('.jpg', '-sm.jpg')} 800w, ${slide.image} 1600w`} 
              sizes={HERO_SIZES} alt={slide.alt} width={1600} height={640} 
              fetchPriority={slideIndex === 0 ? 'high' : 'auto'} decoding="async"
            />
          )}
          <div className="hero__caption">
            <h2>{slide.title}</h2>
            <p>{slide.text}</p>
            <Link className="btn btn--primary" to={slide.to}>{slide.cta}</Link>
          </div>
        </article>
      ))}
      <div className="hero__dots">
        {HERO_SLIDES.map((slide, slideIndex) => (
          <button key={slide.id} type="button" aria-label={`Слайд ${slideIndex + 1}`}
                  aria-current={slideIndex === index} className={slideIndex === index ? 'is-active' : ''}
                  onClick={() => show(slideIndex)} />
        ))}
      </div>
    </section>
  )
}
