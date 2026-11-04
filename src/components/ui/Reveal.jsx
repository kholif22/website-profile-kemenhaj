import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * Scroll reveal ringan berbasis framer-motion.
 * Menggantikan animasi GSAP `.animate` pada template Andromeda.
 */
export default function Reveal({
  children,
  direction = 'up',
  delay = 0,
  duration = 0.5,
  className = '',
  once = true,
}) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }

  const offsets = {
    up: { y: 28 },
    down: { y: -28 },
    left: { x: -48 },
    right: { x: 48 },
    none: {},
  };

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, ...(offsets[direction] || offsets.up) }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once, amount: 0.2 }}
      transition={{ duration, delay, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}
