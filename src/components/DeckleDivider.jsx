import React from 'react';

export default function DeckleDivider({ topColor = '#F6EFE6', bottomColor = '#EDE1D1', flip = false }) {
  return (
    <div
      className="deckle-divider"
      style={{
        background: topColor,
        transform: flip ? 'scaleX(-1)' : undefined,
      }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 600 32" preserveAspectRatio="none">
        <path
          d="M0,18 Q28,8 55,17 T112,15 T168,21 T225,13 T284,18 T340,12 T396,20 T455,14 T512,19 T568,14 L600,17 L600,32 L0,32 Z"
          fill={bottomColor}
        />
        <path
          d="M0,18 Q28,8 55,17 T112,15 T168,21 T225,13 T284,18 T340,12 T396,20 T455,14 T512,19 T568,14 L600,17"
          fill="none"
          stroke="rgba(197, 155, 87, 0.28)"
          strokeWidth="1"
        />
      </svg>
    </div>
  );
}
