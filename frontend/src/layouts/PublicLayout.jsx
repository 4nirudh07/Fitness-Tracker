import { useEffect, useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import heroSprint from '../assets/login-hero.jpg';
import heroStrength from '../assets/login-hero-2.jpg';
import heroConditioning from '../assets/login-hero-3.jpg';
import slideGoggins from '../assets/slide-goggins.jpg';
import slideRecovery from '../assets/slide-recovery.jpg';
import slideSculpt from '../assets/slide-sculpt.jpg';
import '../styles/Auth.css';

const SLIDE_DURATION_MS = 5500;

const SLIDES = [
  {
    src: heroSprint,
    alt: 'Sprinter training in dark studio lighting',
    position: 'center 32%',
    kicker: '01 / Velocity & Cadence',
    title: ['Measure every rep.', 'Outperform yesterday.'],
    quote:
      "Don't quit. Suffer now and live the rest of your life as a champion.",
    author: 'Muhammad Ali',
  },
  {
    src: heroStrength,
    alt: 'Athlete performing barbell deadlift in obsidian studio',
    position: 'center 25%',
    kicker: '02 / Strength & Load',
    title: ['Lift heavier.', 'Recover smarter.'],
    quote: 'The real workout starts when you want to stop.',
    author: 'Ronnie Coleman',
  },
  {
    src: heroConditioning,
    alt: 'Athlete training with battle ropes under studio light beams',
    position: 'center 28%',
    kicker: '03 / Conditioning & Grit',
    title: ['Build stamina.', 'Own your goals.'],
    quote:
      'Everything negative — pressure, challenges — is all an opportunity for me to rise.',
    author: 'Kobe Bryant',
  },
  {
    src: slideGoggins,
    alt: 'Endurance athlete walking in monochrome grit',
    position: 'center 22%',
    kicker: '04 / Endurance & Grit',
    title: ['Stay hard.', 'Outwork yesterday.'],
    quote:
      'You are in danger of living a life so comfortable and soft, that you will die without ever realizing your true potential.',
    author: 'David Goggins',
  },
  {
    src: slideSculpt,
    alt: 'Sculpture of a man carving himself out of stone',
    position: '85% center',
    fit: 'contain',
    kicker: '05 / Self-Discipline',
    title: ['Carve your own', 'standard.'],
    quote:
      'Strength does not come from winning. Your struggles develop your strengths.',
    author: 'Arnold Schwarzenegger',
  },
  {
    src: slideRecovery,
    alt: 'Athlete recovering in cold water in monochrome',
    position: 'center 24%',
    kicker: '06 / Daily Consistency',
    title: ['Show up daily.', 'Earn every inch.'],
    quote:
      'Discipline is doing what you hate to do, but nonetheless doing it like you love it.',
    author: 'Mike Tyson',
  },
];

const TELEMETRY_PILLARS = [
  { index: '01', label: 'Workout Analytics' },
  { index: '02', label: 'Progress Curves' },
  { index: '03', label: 'Goal Precision' },
];

/**
 * Split-screen public layout shell with an animated background slideshow.
 */
function PublicLayout() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % SLIDES.length);
    }, SLIDE_DURATION_MS);

    return () => clearInterval(timer);
  }, [activeIndex]);

  const activeSlide = SLIDES[activeIndex];

  return (
    <div className="auth-shell">
      <aside className="auth-showcase">
        <div className="auth-slideshow" aria-hidden="true">
          {SLIDES.map((slide, index) => (
            <img
              key={slide.kicker}
              src={slide.src}
              alt={slide.alt}
              style={{
                objectPosition: slide.position,
                objectFit: slide.fit || 'cover',
              }}
              className={`auth-showcase-img ${
                slide.fit === 'contain' ? 'is-contain' : ''
              } ${index === activeIndex ? 'is-active' : ''}`}
            />
          ))}
        </div>
        <div className="auth-showcase-overlay" />
        <div className="auth-showcase-grid" />

        <div className="auth-showcase-top">
          <div className="auth-brand">
            <span className="auth-brand-mark" aria-hidden="true">
              <svg
                width="19"
                height="19"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
              </svg>
            </span>
            <span className="auth-brand-text">
              <strong>Fitness</strong> <span>Tracker</span>
            </span>
          </div>
        </div>

        <div className="auth-showcase-bottom">
          <div key={activeSlide.kicker} className="auth-slide-caption">
            <p className="auth-kicker">{activeSlide.kicker}</p>
            <h2 className="auth-hero-title">
              {activeSlide.title[0]}
              <br />
              {activeSlide.title[1]}
            </h2>

            <blockquote className="auth-quote">
              <p className="auth-quote-text">
                &ldquo;{activeSlide.quote}&rdquo;
              </p>
              <footer className="auth-quote-author">
                &mdash; {activeSlide.author}
              </footer>
            </blockquote>
          </div>

          <div
            className="auth-slide-controls"
            role="tablist"
            aria-label="Background slideshow"
          >
            {SLIDES.map((slide, index) => (
              <button
                key={slide.kicker}
                type="button"
                role="tab"
                aria-selected={index === activeIndex}
                aria-label={`Show slide ${index + 1}: ${slide.kicker}`}
                className={`auth-slide-bar ${
                  index === activeIndex ? 'is-active' : ''
                }`}
                onClick={() => setActiveIndex(index)}
              >
                <span className="auth-slide-bar-fill" />
              </button>
            ))}
          </div>

          <div className="auth-pillars">
            {TELEMETRY_PILLARS.map((pillar) => (
              <div key={pillar.index} className="auth-pillar">
                <span className="auth-pillar-index">{pillar.index}</span>
                <span className="auth-pillar-label">{pillar.label}</span>
              </div>
            ))}
          </div>
        </div>
      </aside>

      <section className="auth-stage">
        <div className="auth-stage-top">
          <nav className="auth-mode-switch" aria-label="Authentication pages">
            <NavLink
              to="/login"
              className={({ isActive }) =>
                `auth-mode-tab ${isActive ? 'active' : ''}`
              }
            >
              Sign in
            </NavLink>
            <NavLink
              to="/signup"
              className={({ isActive }) =>
                `auth-mode-tab ${isActive ? 'active' : ''}`
              }
            >
              Create account
            </NavLink>
          </nav>
        </div>

        <main className="auth-stage-center">
          <Outlet />
        </main>

        <footer className="auth-stage-bottom">
          <span>FITNESS TRACKER // STUDIO</span>
          <span>ENCRYPTED JWT SESSION</span>
        </footer>
      </section>
    </div>
  );
}

export default PublicLayout;
