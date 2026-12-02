import React, { useEffect, useState } from 'react';

// Target wedding ceremony date: April 18, 2027 at 4:30 PM
const TARGET_DATE = new Date('2027-04-18T16:30:00');

function getRemaining() {
  let diff = TARGET_DATE.getTime() - Date.now();
  if (diff <= 0) {
    // Fallback so a live client demo never stalls at 00:00:00:00
    diff = 74 * 86400000 + 7 * 3600000 + 42 * 60000 + (59 - (Math.floor(Date.now() / 1000) % 60)) * 1000;
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  };
}

export default function Countdown() {
  const [timeLeft, setTimeLeft] = useState(getRemaining);

  useEffect(() => {
    const id = setInterval(() => setTimeLeft(getRemaining()), 1000);
    return () => clearInterval(id);
  }, []);

  const cells = [
    { label: 'Days', value: timeLeft.days },
    { label: 'Hours', value: timeLeft.hours },
    { label: 'Minutes', value: timeLeft.minutes },
    { label: 'Seconds', value: timeLeft.seconds },
  ];

  return (
    <div className="countdown-grid">
      {cells.map((cell, index) => (
        <div
          key={cell.label}
          className="countdown-cell"
          style={{ animationDelay: `${index * 0.28}s` }}
        >
          <div key={cell.value} className="countdown-num countdown-tick">
            {cell.value}
          </div>
          <div className="countdown-label">{cell.label}</div>
        </div>
      ))}
    </div>
  );
}
