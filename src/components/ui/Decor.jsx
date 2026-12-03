import React from 'react';

/**
 * Lingkaran dekoratif ala Andromeda.
 * `variant`: solid (emas), soft (emas 25%), faint (emas 10%), outline (garis emas).
 */
export function Circle({ className = '', size = 40, variant = 'solid' }) {
  const base = 'pointer-events-none absolute rounded-full';
  const styles = {
    solid: 'bg-primary',
    soft: 'bg-primary/25',
    faint: 'bg-primary/10',
    outline: 'border-2 border-primary/30 bg-transparent',
  };

  return (
    <span
      aria-hidden="true"
      className={`${base} ${styles[variant] || styles.solid} ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

/** Garis putus-putus melengkung sebagai latar panel. */
export function WaveLines({ className = '' }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      viewBox="0 0 1400 600"
      fill="none"
      preserveAspectRatio="none"
    >
      <path
        d="M2 560C35 440 166 230 425 320C749 435 890 300 946 180C1002 60 1149 -50 1400 40"
        stroke="#FFEBC9"
        strokeWidth="2.5"
        strokeDasharray="10 10"
      />
      <path
        d="M1398 0C1365 125 1234 350 975 260C651 145 511 290 455 420C399 550 252 670 2 575"
        stroke="#FFEBC9"
        strokeWidth="2.5"
        strokeDasharray="10 10"
      />
    </svg>
  );
}

/**
 * Panel cream rounded dengan dekorasi lingkaran + wave.
 * Dipakai untuk hero, CTA, dan blok ajakan.
 */
export function DecorativePanel({
  children,
  className = '',
  tone = 'light',
  showWave = true,
  showCircles = true,
  background = null,
}) {
  const backgrounds = {
    light: 'bg-theme-light',
    white: 'bg-white',
    primary: 'bg-primary',
    dark: 'bg-plhut-black',
  };

  return (
    <div className={`relative overflow-hidden rounded-2xl ${backgrounds[tone] || backgrounds.light} ${className}`}>
      {background}

      {showWave && (
        <WaveLines className="pointer-events-none absolute inset-0 h-full w-full opacity-60" />
      )}

      {showCircles && (
        <>
          <Circle className="left-[4%] top-[12%]" size={24} variant="outline" />
          <Circle className="left-[2%] top-[38%]" size={72} variant="faint" />
          <Circle className="bottom-[10%] left-[7%]" size={40} variant="outline" />
          <Circle className="right-[5%] top-[16%]" size={18} />
          <Circle className="right-[2%] top-[42%]" size={64} variant="outline" />
          <Circle className="bottom-[14%] right-[8%]" size={34} variant="soft" />
          <Circle className="bottom-[6%] right-[26%]" size={16} variant="faint" />
          <Circle className="left-[24%] top-[6%]" size={14} variant="faint" />
        </>
      )}

      <div className="relative z-10">{children}</div>
    </div>
  );
}

export default DecorativePanel;
