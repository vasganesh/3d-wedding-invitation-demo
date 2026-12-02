import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, Sparkles } from 'lucide-react';
import Envelope3D from './components/Envelope3D';
import FloatingPetals3D from './components/FloatingPetals3D';
import DeckleDivider from './components/DeckleDivider';
import Countdown from './components/Countdown';
import Timeline3D from './components/Timeline3D';
import VenueSection from './components/VenueSection';
import DressCodeSection from './components/DressCodeSection';
import RsvpModal from './components/RsvpModal';
import DemoControls from './components/DemoControls';
import { audioEngine } from './utils/audioEngine';

function SectionOrnament() {
  return (
    <div className="section-ornament" aria-hidden="true">
      <span className="line" />
      <Sparkles size={12} />
      <span className="line" />
    </div>
  );
}

export default function App() {
  const [theme, setTheme] = useState('emerald');
  const [frameMode, setFrameMode] = useState('phone');
  const [isOpened, setIsOpened] = useState(false);
  const [envelopeKey, setEnvelopeKey] = useState(0);
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [rsvpOpen, setRsvpOpen] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  const scrollerRef = useRef(null);
  const detailsRef = useRef(null);

  // Sync theme attribute for CSS variables
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // IntersectionObserver for luxury scroll reveal animations
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;

    const targets = scroller.querySelectorAll('.reveal-block');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      },
      { root: scroller, threshold: 0.06 }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isOpened]);

  const handleScroll = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollHeight - el.clientHeight);
    setScrollProgress(el.scrollTop / max);
  };

  const handleOpenStart = useCallback(() => {
    audioEngine.playChimeSealBreak();
    setTimeout(() => {
      audioEngine.start();
      setMusicPlaying(true);
    }, 450);
  }, []);

  const handleOpenComplete = useCallback(() => {
    setIsOpened(true);
  }, []);

  const handleReplayEnvelope = () => {
    if (scrollerRef.current) {
      scrollerRef.current.scrollTo({ top: 0 });
    }
    setIsOpened(false);
    setEnvelopeKey((k) => k + 1);
  };

  const toggleMusic = () => {
    const playing = audioEngine.toggle();
    setMusicPlaying(playing);
  };

  const scrollToDetails = () => {
    detailsRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="studio-backdrop">
      <div className={`invite-shell ${frameMode === 'phone' ? 'phone-frame' : 'full-frame'}`}>
        {/* Client Presentation Controls */}
        <DemoControls
          theme={theme}
          onThemeChange={(newTheme) => {
            setTheme(newTheme);
          }}
          onReplayEnvelope={handleReplayEnvelope}
          frameMode={frameMode}
          onToggleFrame={() => setFrameMode((m) => (m === 'phone' ? 'full' : 'phone'))}
        />

        {/* 3D WebGL Envelope Intro Overlay */}
        {!isOpened && (
          <Envelope3D
            key={envelopeKey}
            theme={theme}
            isOpened={isOpened}
            onOpenStart={handleOpenStart}
            onOpenComplete={handleOpenComplete}
          />
        )}

        {/* Ambient 3D Floating Petals & Fireflies once opened */}
        {isOpened && <FloatingPetals3D scrollProgress={scrollProgress} />}

        {/* Main Scrollable Invitation */}
        <div ref={scrollerRef} className="invite-scroller" onScroll={handleScroll}>
          {/* HERO SECTION */}
          <section className="hero-section">
            <img
              src="/assets/hero-conservatory.jpg"
              alt="Botanical Glass Conservatory Archway"
              className="hero-art-backdrop"
              style={{
                transform: `translateY(${Math.min(48, scrollProgress * 120)}px) scale(${
                  1 + Math.min(0.06, scrollProgress * 0.14)
                })`,
              }}
            />
            <div className="hero-sunbeam-overlay" />
            <div className="hero-vignette" />

            <div className={`hero-content ${isOpened ? 'hero-entered' : ''}`}>
              <div className="hero-eyebrow">Wedding Day</div>
              <div className="hero-date-pill">04 . 18 . 27</div>
              <h1 className="hero-couple-names">
                Camille
                <div className="hero-amp">&amp;</div>
                Lorenzo
              </h1>
            </div>

            <button
              type="button"
              onClick={scrollToDetails}
              className="hero-scroll-cue"
              aria-label="Scroll down to wedding details"
            >
              <span>Scroll down</span>
              <ChevronDown size={16} />
            </button>
          </section>

          <DeckleDivider topColor="#F6EFE6" bottomColor="#EDE1D1" />

          {/* WELCOME & COUNTDOWN */}
          <section ref={detailsRef} className="invite-section alt-band">
            <div className="reveal-block">
              <div className="section-script-title" style={{ fontSize: 33 }}>
                Camille &amp; Lorenzo
              </div>
              <p
                style={{
                  fontFamily: 'Cormorant Garamond, serif',
                  fontStyle: 'italic',
                  fontSize: 20,
                  color: 'var(--ink-primary)',
                }}
              >
                warmly invite you to share in their celebration
              </p>
              <p className="welcome-quote">
                Beneath glass arches, olive boughs, and autumn candlelight, join us for an intimate
                evening of vows, music, and timeless joy.
              </p>
            </div>

            <div className="reveal-block" style={{ marginTop: 40 }}>
              <div className="section-script-title">The Celebration Begins In</div>
              <SectionOrnament />
              <Countdown />
            </div>
          </section>

          <DeckleDivider topColor="#EDE1D1" bottomColor="#F6EFE6" flip />

          {/* SCHEDULE OF EVENTS */}
          <section className="invite-section">
            <div className="reveal-block">
              <div className="section-script-title">Schedule of Events</div>
              <SectionOrnament />
            </div>
            <div className="reveal-block">
              <Timeline3D scrollerRef={scrollerRef} />
            </div>
          </section>

          <DeckleDivider topColor="#F6EFE6" bottomColor="#EDE1D1" />

          {/* LOCATION & INTERACTIVE ESTATE MAP */}
          <section className="invite-section alt-band">
            <div className="reveal-block">
              <div className="section-script-title">Location</div>
              <SectionOrnament />
              <VenueSection />
            </div>
          </section>

          <DeckleDivider topColor="#EDE1D1" bottomColor="#F6EFE6" flip />

          {/* DRESS CODE */}
          <section className="invite-section">
            <div className="reveal-block">
              <div className="section-script-title">Dress Code</div>
              <SectionOrnament />
              <DressCodeSection />
            </div>
          </section>

          <DeckleDivider topColor="#F6EFE6" bottomColor="#EDE1D1" />

          {/* RSVP WAX SEAL SECTION */}
          <section className="invite-section alt-band" style={{ paddingBottom: 88 }}>
            <div className="reveal-block">
              <div className="section-script-title">Confirm Your Attendance</div>
              <SectionOrnament />
              <p
                style={{
                  fontSize: 16,
                  lineHeight: 1.6,
                  color: 'var(--ink-muted)',
                  maxWidth: 280,
                  margin: '0 auto',
                }}
              >
                To help us prepare this unforgettable celebration, kindly confirm your attendance by
                March 10.
              </p>

              <button
                type="button"
                onClick={() => setRsvpOpen(true)}
                className="rsvp-wax-btn"
                aria-label="Open RSVP form"
              >
                <svg viewBox="0 0 120 120" width="112" height="112">
                  <defs>
                    <radialGradient id="waxRsvpGrad" cx="38%" cy="32%" r="65%">
                      <stop offset="0%" stopColor="var(--accent-rose)" />
                      <stop offset="58%" stopColor="var(--accent-primary)" />
                      <stop offset="100%" stopColor="var(--accent-deep)" />
                    </radialGradient>
                  </defs>
                  {/* Organic wax perimeter */}
                  <path
                    d="M60,7 C69,5 76,12 85,11 C94,10 99,20 105,27 C112,35 109,45 113,54 C116,64 109,74 108,84 C107,94 97,99 88,105 C79,112 69,109 59,113 C49,117 39,108 30,106 C20,104 14,95 10,85 C6,75 11,64 8,54 C5,44 13,34 17,25 C21,16 32,14 41,10 C49,7 54,8 60,7 Z"
                    fill="url(#waxRsvpGrad)"
                    stroke="rgba(229, 203, 150, 0.45)"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="38"
                    fill="none"
                    stroke="rgba(246, 239, 230, 0.28)"
                    strokeWidth="2.5"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="34"
                    fill="none"
                    stroke="rgba(229, 203, 150, 0.35)"
                    strokeWidth="1"
                  />
                  <text
                    x="60"
                    y="62"
                    textAnchor="middle"
                    fill="#f4e6d2"
                    fontSize="18"
                    fontFamily="Cormorant Garamond, serif"
                    letterSpacing="3"
                  >
                    RSVP
                  </text>
                  <path
                    d="M44,72 Q60,77 76,72"
                    fill="none"
                    stroke="rgba(229, 203, 150, 0.5)"
                    strokeWidth="1"
                  />
                </svg>
              </button>

              <div
                style={{
                  fontFamily: 'Cormorant Garamond, serif',
                  fontStyle: 'italic',
                  fontSize: 16,
                  color: 'var(--ink-muted)',
                  marginBottom: 28,
                }}
              >
                Click to open
              </div>

              <div className="section-script-title" style={{ fontSize: 30, marginBottom: 4 }}>
                Hope to see you there!
              </div>
              <div
                style={{
                  fontFamily: 'Cormorant Garamond, serif',
                  fontSize: 19,
                  letterSpacing: '0.06em',
                  color: 'var(--ink-primary)',
                }}
              >
                Camille &amp; Lorenzo
              </div>
            </div>
          </section>
        </div>

        {/* Floating Audio Toggle */}
        {isOpened && (
          <button
            type="button"
            onClick={toggleMusic}
            className="floating-audio-btn"
            aria-label={musicPlaying ? 'Pause ambient music' : 'Play ambient music'}
            title={musicPlaying ? 'Pause ambient music' : 'Play ambient music'}
          >
            <div className={`audio-bars ${musicPlaying ? '' : 'paused'}`}>
              <span />
              <span />
              <span />
            </div>
          </button>
        )}

        {/* RSVP Modal */}
        <RsvpModal open={rsvpOpen} onClose={() => setRsvpOpen(false)} />
      </div>
    </div>
  );
}
