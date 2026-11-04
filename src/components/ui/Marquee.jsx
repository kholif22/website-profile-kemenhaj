import React from 'react';

/**
 * Marquee horizontal tanpa dependency (pengganti Swiper autoplay Andromeda).
 * Item diduplikasi agar animasi loop mulus; duplikat disembunyikan dari pembaca layar.
 */
export default function Marquee({ items = [], duration = 32, className = '', itemClassName = '' }) {
  if (!items.length) return null;

  const track = [...items, ...items];

  return (
    <div
      className={`marquee ${className}`}
      style={{ '--marquee-duration': `${duration}s` }}
    >
      <div className="marquee-track">
        {track.map((item, index) => {
          const isDuplicate = index >= items.length;
          return (
            <div
              key={`marquee-${index}`}
              className={`marquee-item ${itemClassName}`}
              aria-hidden={isDuplicate ? 'true' : undefined}
            >
              {item}
            </div>
          );
        })}
      </div>
    </div>
  );
}
