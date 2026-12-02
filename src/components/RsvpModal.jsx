import React, { useState } from 'react';
import { CalendarPlus, CheckCircle2, Sparkles, X } from 'lucide-react';

function downloadIcsInvite() {
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Camille and Lorenzo//Wedding Invitation//EN',
    'BEGIN:VEVENT',
    'UID:camille-lorenzo-20270418@villaaurelia.example',
    'DTSTAMP:20261202T000000Z',
    'DTSTART:20270418T233000Z',
    'DTEND:20270419T060000Z',
    'SUMMARY:Camille & Lorenzo — Wedding Celebration',
    'LOCATION:Villa Aurelia Conservatory, 420 Cypress Ridge Rd, Napa Valley, CA',
    'DESCRIPTION:Garden Arrival at 4:30 PM, Conservatory Vows at 5:30 PM, Candlelit Dinner & Starlight Waltz.',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');

  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'Camille-and-Lorenzo-Wedding.ics';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export default function RsvpModal({ open, onClose }) {
  const [name, setName] = useState('');
  const [attending, setAttending] = useState('yes');
  const [guests, setGuests] = useState('2');
  const [entree, setEntree] = useState('herb-sea-bass');
  const [song, setSong] = useState('');
  const [note, setNote] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSubmitted(true);
  };

  const resetAndClose = () => {
    setSubmitted(false);
    onClose();
  };

  return (
    <div className="rsvp-backdrop" onClick={resetAndClose} role="dialog" aria-modal="true">
      <div className="rsvp-sheet" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={resetAndClose}
          aria-label="Close RSVP modal"
          style={{
            position: 'absolute',
            top: 14,
            right: 14,
            width: 30,
            height: 30,
            borderRadius: '50%',
            border: '1px solid var(--border-hairline)',
            background: '#fffaf2',
            color: 'var(--ink-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
          }}
        >
          <X size={15} />
        </button>

        {!submitted ? (
          <form onSubmit={handleSubmit}>
            <div style={{ textAlign: 'center', marginBottom: 18 }}>
              <div className="section-script-title" style={{ fontSize: 32, marginBottom: 2 }}>
                Confirm Your Attendance
              </div>
              <p
                style={{
                  fontFamily: 'Montserrat, sans-serif',
                  fontSize: 10,
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  color: 'var(--ink-muted)',
                }}
              >
                Kindly Respond by March 10, 2027
              </p>
            </div>

            <div className="rsvp-field">
              <label className="rsvp-label" htmlFor="rsvp-name">
                Your Full Name
              </label>
              <input
                id="rsvp-name"
                className="rsvp-input"
                type="text"
                placeholder="e.g. Elena & Marco Bellini"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>

            <div className="rsvp-field">
              <span className="rsvp-label">Will you be attending?</span>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                <button
                  type="button"
                  onClick={() => setAttending('yes')}
                  style={{
                    padding: '10px 8px',
                    borderRadius: 10,
                    border:
                      attending === 'yes'
                        ? '1.5px solid var(--accent-primary)'
                        : '1px solid rgba(197, 155, 87, 0.35)',
                    background: attending === 'yes' ? 'rgba(23, 54, 44, 0.08)' : '#fffdf9',
                    color: 'var(--ink-primary)',
                    fontFamily: 'Cormorant Garamond, serif',
                    fontSize: 15,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Accepts with Pleasure
                </button>
                <button
                  type="button"
                  onClick={() => setAttending('no')}
                  style={{
                    padding: '10px 8px',
                    borderRadius: 10,
                    border:
                      attending === 'no'
                        ? '1.5px solid var(--accent-rose)'
                        : '1px solid rgba(197, 155, 87, 0.35)',
                    background: attending === 'no' ? 'rgba(139, 58, 71, 0.08)' : '#fffdf9',
                    color: 'var(--ink-primary)',
                    fontFamily: 'Cormorant Garamond, serif',
                    fontSize: 15,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Declines with Regret
                </button>
              </div>
            </div>

            {attending === 'yes' && (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.4fr', gap: 10 }}>
                  <div className="rsvp-field">
                    <label className="rsvp-label" htmlFor="rsvp-guests">
                      Guests
                    </label>
                    <select
                      id="rsvp-guests"
                      className="rsvp-select"
                      value={guests}
                      onChange={(e) => setGuests(e.target.value)}
                    >
                      <option value="1">1 Guest</option>
                      <option value="2">2 Guests</option>
                      <option value="3">3 Guests</option>
                      <option value="4">4 Guests</option>
                    </select>
                  </div>

                  <div className="rsvp-field">
                    <label className="rsvp-label" htmlFor="rsvp-entree">
                      Tasting Menu
                    </label>
                    <select
                      id="rsvp-entree"
                      className="rsvp-select"
                      value={entree}
                      onChange={(e) => setEntree(e.target.value)}
                    >
                      <option value="herb-sea-bass">Herb-Crusted Sea Bass</option>
                      <option value="tuscan-filet">Tuscan Truffle Filet</option>
                      <option value="wild-mushroom">Wild Mushroom Risotto (V)</option>
                    </select>
                  </div>
                </div>

                <div className="rsvp-field">
                  <label className="rsvp-label" htmlFor="rsvp-song">
                    Song Request for the Dance Floor
                  </label>
                  <input
                    id="rsvp-song"
                    className="rsvp-input"
                    type="text"
                    placeholder="Optional — what gets you dancing?"
                    value={song}
                    onChange={(e) => setSong(e.target.value)}
                  />
                </div>
              </>
            )}

            <div className="rsvp-field">
              <label className="rsvp-label" htmlFor="rsvp-note">
                Wishes &amp; Dietary Notes
              </label>
              <textarea
                id="rsvp-note"
                className="rsvp-textarea"
                rows={2}
                placeholder="Share a warm note for Camille & Lorenzo..."
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </div>

            <button type="submit" className="rsvp-submit-btn">
              Send RSVP
            </button>
          </form>
        ) : (
          <div style={{ textAlign: 'center', padding: '14px 6px' }}>
            <div
              style={{
                width: 56,
                height: 56,
                margin: '0 auto 12px',
                borderRadius: '50%',
                background: 'rgba(23, 54, 44, 0.1)',
                color: 'var(--accent-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <CheckCircle2 size={30} />
            </div>
            <div className="section-script-title" style={{ fontSize: 34 }}>
              {attending === 'yes' ? 'We Cannot Wait!' : 'You Will Be Missed'}
            </div>
            <p
              style={{
                fontSize: 16,
                lineHeight: 1.6,
                color: 'var(--ink-muted)',
                margin: '8px 0 18px',
              }}
            >
              Thank you, <strong style={{ color: 'var(--ink-primary)' }}>{name}</strong>.{' '}
              {attending === 'yes'
                ? `Your RSVP for ${guests} ${guests === '1' ? 'guest' : 'guests'} at Villa Aurelia Conservatory has been joyfully recorded.`
                : 'Your warm wishes have been received by Camille & Lorenzo.'}
            </p>

            {attending === 'yes' && (
              <button
                type="button"
                onClick={downloadIcsInvite}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 8,
                  width: '100%',
                  padding: '11px 16px',
                  borderRadius: 12,
                  border: '1px solid var(--gold-foil)',
                  background: '#fffaf2',
                  color: 'var(--accent-primary)',
                  fontFamily: 'Montserrat, sans-serif',
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: '0.12em',
                  textTransform: 'uppercase',
                  cursor: 'pointer',
                  marginBottom: 10,
                }}
              >
                <CalendarPlus size={15} /> Add to Calendar (.ics)
              </button>
            )}

            <button type="button" onClick={resetAndClose} className="rsvp-submit-btn">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Sparkles size={13} /> Return to Invitation
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
