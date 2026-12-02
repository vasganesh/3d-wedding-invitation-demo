import React, { useState } from 'react';
import { Check, Copy, ExternalLink, MapPin } from 'lucide-react';

const LANDMARKS = [
  {
    id: 'glasshouse',
    name: 'The Glasshouse Conservatory',
    detail: 'Ceremony Vows • 5:30 PM',
    x: 53,
    y: 46,
    primary: true,
  },
  {
    id: 'valet',
    name: 'Cypress Gate & Valet',
    detail: 'Complimentary Arrival Valet • 4:30 PM',
    x: 23,
    y: 72,
    primary: false,
  },
  {
    id: 'terrace',
    name: 'Olive Grove Terrace',
    detail: 'Golden Aperitivo & String Quartet',
    x: 78,
    y: 34,
    primary: false,
  },
];

export default function VenueSection() {
  const [selectedPin, setSelectedPin] = useState(LANDMARKS[0]);
  const [copied, setCopied] = useState(false);

  const address = 'Villa Aurelia Conservatory, 420 Cypress Ridge Rd, Napa Valley, CA';

  const handleCopy = () => {
    navigator.clipboard?.writeText(address).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ marginTop: 8 }}>
      <div className="venue-meta">Villa Aurelia Conservatory</div>
      <p className="venue-address">
        Sunday, April 18, 2027 at 4:30 PM
        <br />
        420 Cypress Ridge Road, Napa Valley, California
      </p>

      <div className="venue-illustration-wrap">
        <img
          src="/assets/venue-villa.jpg"
          alt="Villa Aurelia Conservatory watercolor illustration"
          className="venue-illustration"
        />
      </div>

      {/* Interactive Stylized Estate Map Card */}
      <div className="interactive-map-card">
        <div className="map-canvas-area">
          <a
            href="https://maps.google.com/?q=Napa+Valley+California"
            target="_blank"
            rel="noreferrer"
            className="map-open-btn"
          >
            Open in Maps <ExternalLink size={11} />
          </a>

          <button
            type="button"
            onClick={handleCopy}
            className="map-open-btn"
            style={{ left: 'auto', right: 10 }}
          >
            {copied ? (
              <>
                Copied <Check size={11} />
              </>
            ) : (
              <>
                Address <Copy size={11} />
              </>
            )}
          </button>

          {/* Stylized Topographic Estate Map SVG */}
          <svg
            viewBox="0 0 360 225"
            width="100%"
            height="100%"
            style={{ display: 'block' }}
            aria-label="Interactive estate map"
          >
            <defs>
              <linearGradient id="pondGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#c4d6cf" />
                <stop offset="100%" stopColor="#9eb8ae" />
              </linearGradient>
            </defs>
            <rect width="360" height="225" fill="#ede4d4" />
            {/* Botanical garden lawns */}
            <path d="M0,120 Q90,95 160,130 T360,105 L360,225 L0,225 Z" fill="#dfe4d2" />
            <path d="M185,0 Q235,55 360,42 L360,0 Z" fill="#dce2cf" />
            {/* Reflecting pool with animated water ripples */}
            <ellipse cx="255" cy="162" rx="68" ry="26" fill="url(#pondGrad)" opacity="0.85" />
            <ellipse
              cx="255"
              cy="162"
              rx="28"
              ry="10"
              fill="none"
              stroke="rgba(255,250,240,0.6)"
              strokeWidth="1"
              className="map-pool-ripple"
            />
            <ellipse
              cx="255"
              cy="162"
              rx="48"
              ry="17"
              fill="none"
              stroke="rgba(255,250,240,0.4)"
              strokeWidth="0.9"
              className="map-pool-ripple delay"
            />
            {/* Winding estate drives */}
            <path
              d="M-10,195 Q75,180 110,145 T195,105 T320,65"
              fill="none"
              stroke="#fffaf0"
              strokeWidth="9"
              strokeLinecap="round"
            />
            <path
              d="M-10,195 Q75,180 110,145 T195,105 T320,65"
              fill="none"
              stroke="rgba(197, 155, 87, 0.45)"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
            <path
              d="M110,145 Q130,185 185,188"
              fill="none"
              stroke="#fffaf0"
              strokeWidth="6"
              strokeLinecap="round"
            />
            {/* Architectural Glasshouse footprint */}
            <rect
              x="166"
              y="84"
              width="52"
              height="32"
              rx="4"
              fill="#d5c7b2"
              stroke="#9a8364"
              strokeWidth="1.2"
            />
            <text
              x="192"
              y="130"
              textAnchor="middle"
              fill="#5d4e42"
              fontSize="8"
              fontFamily="Montserrat, sans-serif"
              letterSpacing="1.6"
            >
              VILLA AURELIA
            </text>
            <text
              x="255"
              y="165"
              textAnchor="middle"
              fill="#4d685e"
              fontSize="7"
              fontFamily="Montserrat, sans-serif"
              letterSpacing="1.2"
            >
              REFLECTING POOL
            </text>
          </svg>

          {LANDMARKS.map((pin) => {
            const isSelected = selectedPin.id === pin.id;
            return (
              <button
                key={pin.id}
                type="button"
                onClick={() => setSelectedPin(pin)}
                className={`map-pin-btn ${isSelected ? 'selected' : ''}`}
                style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
                aria-label={pin.name}
              >
                <div
                  className={pin.primary ? 'map-pin-halo' : undefined}
                  style={{
                    width: pin.primary ? 30 : 24,
                    height: pin.primary ? 30 : 24,
                    borderRadius: '50%',
                    background: isSelected ? 'var(--accent-primary)' : '#fffaf2',
                    color: isSelected ? '#f6efe6' : 'var(--accent-primary)',
                    border: '2px solid var(--gold-foil)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 6px 14px rgba(0,0,0,0.2)',
                  }}
                >
                  <MapPin size={pin.primary ? 15 : 12} />
                </div>
              </button>
            );
          })}
        </div>

        <div className="map-info-bar">
          <div>
            <div
              style={{
                fontFamily: 'Cormorant Garamond, serif',
                fontSize: 16,
                fontWeight: 600,
                color: 'var(--accent-primary)',
              }}
            >
              {selectedPin.name}
            </div>
            <div
              style={{
                fontFamily: 'Montserrat, sans-serif',
                fontSize: 10,
                color: 'var(--ink-muted)',
                marginTop: 1,
              }}
            >
              {selectedPin.detail}
            </div>
          </div>
          <span
            style={{
              fontFamily: 'Montserrat, sans-serif',
              fontSize: 9,
              textTransform: 'uppercase',
              letterSpacing: '0.12em',
              color: 'var(--gold-foil)',
              whiteSpace: 'nowrap',
            }}
          >
            Tap Pins
          </span>
        </div>
      </div>
    </div>
  );
}
