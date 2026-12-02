import React, { useState } from 'react';
import { Monitor, RotateCcw, SlidersHorizontal, Smartphone, X } from 'lucide-react';

const THEMES = [
  { id: 'emerald', label: 'Emerald Velvet', dot: '#17362c' },
  { id: 'burgundy', label: 'Burgundy Velvet', dot: '#591625' },
  { id: 'sapphire', label: 'Sapphire Velvet', dot: '#16243b' },
];

export default function DemoControls({
  theme,
  onThemeChange,
  onReplayEnvelope,
  frameMode,
  onToggleFrame,
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="demo-hud">
      <button
        type="button"
        className="demo-pill-btn"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        {open ? <X size={12} /> : <SlidersHorizontal size={12} />}
        <span>Demo Studio</span>
      </button>

      {open && (
        <div className="demo-drawer">
          <div
            style={{
              fontFamily: 'Montserrat, sans-serif',
              fontSize: 9,
              letterSpacing: '0.16em',
              textTransform: 'uppercase',
              color: '#cfa45e',
              marginBottom: 8,
            }}
          >
            Client Presentation Controls
          </div>

          <button
            type="button"
            onClick={() => {
              onReplayEnvelope();
              setOpen(false);
            }}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '8px 10px',
              borderRadius: 10,
              border: '1px solid rgba(229, 203, 150, 0.28)',
              background: 'rgba(255,255,255,0.06)',
              color: '#f7efe3',
              fontFamily: 'Montserrat, sans-serif',
              fontSize: 11,
              cursor: 'pointer',
              marginBottom: 8,
            }}
          >
            <RotateCcw size={13} /> Replay 3D Envelope
          </button>

          <button
            type="button"
            onClick={onToggleFrame}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '8px 10px',
              borderRadius: 10,
              border: '1px solid rgba(229, 203, 150, 0.28)',
              background: 'rgba(255,255,255,0.06)',
              color: '#f7efe3',
              fontFamily: 'Montserrat, sans-serif',
              fontSize: 11,
              cursor: 'pointer',
              marginBottom: 10,
            }}
          >
            {frameMode === 'phone' ? <Monitor size={13} /> : <Smartphone size={13} />}
            {frameMode === 'phone' ? 'Expand View' : 'Phone Mockup'}
          </button>

          <div
            style={{
              fontFamily: 'Montserrat, sans-serif',
              fontSize: 9,
              letterSpacing: '0.14em',
              textTransform: 'uppercase',
              color: '#b6aba0',
              marginBottom: 6,
            }}
          >
            Envelope Velvet Theme
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            {THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onThemeChange(t.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '6px 9px',
                  borderRadius: 8,
                  border:
                    theme === t.id
                      ? '1px solid #e5cb96'
                      : '1px solid rgba(255,255,255,0.1)',
                  background: theme === t.id ? 'rgba(229, 203, 150, 0.14)' : 'transparent',
                  color: '#f7efe3',
                  fontFamily: 'Montserrat, sans-serif',
                  fontSize: 10,
                  cursor: 'pointer',
                  textAlign: 'left',
                }}
              >
                <span
                  style={{
                    width: 12,
                    height: 12,
                    borderRadius: '50%',
                    background: t.dot,
                    border: '1px solid rgba(255,255,255,0.45)',
                  }}
                />
                {t.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
