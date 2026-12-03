import React from 'react';

/**
 * Judul section: eyebrow opsional + judul bergaris emas + deskripsi.
 * `align`: center | left
 */
export default function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'center',
  className = '',
  titleAs: TitleTag = 'h2',
}) {
  const centered = align === 'center';

  return (
    <div className={`${centered ? 'text-center' : 'text-left'} ${className}`}>
      {eyebrow && (
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary-ink">
          {eyebrow}
        </p>
      )}
      <TitleTag className={`section-heading ${eyebrow ? 'mt-3' : ''} ${centered ? '' : 'bar-left'}`}>
        {title}
      </TitleTag>
      {description && (
        <p
          className={`mt-6 max-w-2xl text-sm leading-relaxed text-text md:text-base ${
            centered ? 'mx-auto' : ''
          }`}
        >
          {description}
        </p>
      )}
    </div>
  );
}
