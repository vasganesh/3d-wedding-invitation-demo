import React, { useState } from 'react';

const SWATCHES = [
  {
    id: 'emerald',
    name: 'Emerald Velvet',
    color: '#173b2f',
    gradient: 'radial-gradient(circle at 32% 30%, #2c6753, #123026 70%, #091a14)',
    tip: 'Deep forest velvet gowns & dinner jackets for the evening conservatory.',
  },
  {
    id: 'champagne',
    name: 'Champagne Silk',
    color: '#dec398',
    gradient: 'radial-gradient(circle at 32% 30%, #f5e6cb, #d9bc8c 70%, #b3925e)',
    tip: 'Warm bias-cut satin, champagne silk, and subtle gold accessories.',
  },
  {
    id: 'bronze',
    name: 'Antique Bronze',
    color: '#7e5a36',
    gradient: 'radial-gradient(circle at 32% 30%, #a57a4c, #73502e 70%, #4b321a)',
    tip: 'Rich espresso-bronze tones that glow warmly beneath courtyard lanterns.',
  },
  {
    id: 'obsidian',
    name: 'Midnight Black-Tie',
    color: '#1b1d20',
    gradient: 'radial-gradient(circle at 32% 30%, #3a3f46, #181a1d 70%, #0b0c0e)',
    tip: 'Classic black-tie tailoring with crisp ivory shirting and bow ties.',
  },
];

export default function DressCodeSection() {
  const [active, setActive] = useState(SWATCHES[0]);

  return (
    <div>
      <p
        style={{
          fontSize: 16,
          lineHeight: 1.65,
          color: 'var(--ink-muted)',
          maxWidth: 300,
          margin: '4px auto 12px',
        }}
      >
        We kindly invite our guests to celebrate in Black-Tie Conservatory attire inspired by
        Emerald Velvet, Champagne Silk, and Antique Bronze.
      </p>

      <div className="swatch-row" role="radiogroup" aria-label="Dress code color palette">
        {SWATCHES.map((swatch) => (
          <button
            key={swatch.id}
            type="button"
            className={`swatch-chip ${active.id === swatch.id ? 'active' : ''}`}
            style={{ background: swatch.gradient }}
            onClick={() => setActive(swatch)}
            aria-label={swatch.name}
            aria-checked={active.id === swatch.id}
          />
        ))}
      </div>

      <div className="swatch-caption">
        <strong style={{ color: 'var(--accent-primary)', fontWeight: 600 }}>{active.name}:</strong>{' '}
        {active.tip}
      </div>

      <img
        src="/assets/dress-code-attire.jpg"
        alt="Formal wedding attire palette illustration"
        className="attire-art"
      />
    </div>
  );
}
