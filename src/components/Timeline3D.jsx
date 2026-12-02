import React, { useEffect, useRef, useState } from 'react';

const EVENTS = [
  { time: '4:30 PM', title: 'Garden Arrival', sub: 'Limestone Courtyard & Prosecco' },
  { time: '5:30 PM', title: 'Ceremony Vows', sub: 'Inside the Glass Conservatory' },
  { time: '6:30 PM', title: 'Golden Aperitivo', sub: 'String Quartet on the Terrace' },
  { time: '8:00 PM', title: 'Candlelit Dinner', sub: 'Tuscan Tasting Under Lanterns' },
  { time: '9:45 PM', title: 'Starlight Waltz', sub: 'Dancing by the Reflecting Pool' },
];

export default function Timeline3D({ scrollerRef }) {
  const wrapRef = useRef(null);
  const [travelPct, setTravelPct] = useState(8);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const scroller = scrollerRef?.current;
    if (!scroller) return;

    const handleScroll = () => {
      const el = wrapRef.current;
      if (!el) return;
      const scrollerRect = scroller.getBoundingClientRect();
      const rect = el.getBoundingClientRect();

      const viewCenter = scrollerRect.top + scrollerRect.height * 0.56;
      const rel = (viewCenter - rect.top) / Math.max(rect.height, 1);
      const clamped = Math.max(0.06, Math.min(0.94, rel));
      setTravelPct(clamped * 100);

      const idx = Math.min(EVENTS.length - 1, Math.max(0, Math.floor(clamped * EVENTS.length)));
      setActiveIdx(idx);
    };

    handleScroll();
    scroller.addEventListener('scroll', handleScroll, { passive: true });
    return () => scroller.removeEventListener('scroll', handleScroll);
  }, [scrollerRef]);

  return (
    <div ref={wrapRef} className="timeline-wrapper">
      <div className="timeline-spine" />

      {/* Traveling sculpted botanical rose emblem */}
      <div
        className="timeline-traveler"
        style={{
          top: `${travelPct}%`,
          transform: `translate(-50%, -50%) rotate(${travelPct * 2.2}deg)`,
        }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 64 64" width="36" height="36">
          <defs>
            <radialGradient id="roseGrad" cx="42%" cy="38%" r="60%">
              <stop offset="0%" stopColor="#b95665" />
              <stop offset="55%" stopColor="var(--accent-rose)" />
              <stop offset="100%" stopColor="#3c1118" />
            </radialGradient>
          </defs>
          <circle cx="32" cy="32" r="24" fill="url(#roseGrad)" />
          <path
            d="M32 14 C40 16, 46 24, 42 32 C46 40, 38 48, 30 46 C22 48, 16 40, 20 32 C16 24, 24 14, 32 14 Z"
            fill="none"
            stroke="rgba(255,230,210,0.55)"
            strokeWidth="1.5"
          />
          <path
            d="M32 22 C37 22, 40 27, 38 32 C40 37, 35 41, 30 39 C25 40, 23 35, 25 30 C24 25, 28 22, 32 22 Z"
            fill="none"
            stroke="rgba(255,235,220,0.65)"
            strokeWidth="1.3"
          />
          <circle cx="32" cy="31" r="4" fill="#f0d5a8" opacity="0.85" />
        </svg>
      </div>

      {EVENTS.map((ev, idx) => (
        <div
          key={ev.time}
          className={`timeline-row ${idx === activeIdx ? 'is-active' : ''}`}
          onClick={() => {
            setActiveIdx(idx);
            setTravelPct(((idx + 0.5) / EVENTS.length) * 100);
          }}
          style={{ cursor: 'pointer' }}
        >
          <div className="timeline-time">{ev.time}</div>
          <div className="timeline-dot-col">
            <div className="timeline-dot" />
          </div>
          <div className="timeline-event">
            <div className="timeline-event-title">{ev.title}</div>
            <div className="timeline-event-sub">{ev.sub}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
