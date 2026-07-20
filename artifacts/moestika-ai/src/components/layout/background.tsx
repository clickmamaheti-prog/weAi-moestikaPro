import { useMemo } from 'react';
import { motion } from 'framer-motion';

export function Background() {
  const particles = useMemo(
    () =>
      Array.from({ length: 22 }, (_, i) => ({
        id: i,
        size: Math.random() * 2.5 + 1,
        left: Math.random() * 100,
        top: Math.random() * 100,
        dur: Math.random() * 10 + 10,
        delay: Math.random() * 6,
        opacity: Math.random() * 0.35 + 0.08,
      })),
    []
  );

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden" style={{ background: '#09090B' }}>
      <div className="aurora">
        <div className="blob blob-cyan" />
        <div className="blob blob-purple" />
        <div className="blob blob-pink" />
      </div>
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute rounded-full"
          style={{
            width: p.size,
            height: p.size,
            left: `${p.left}%`,
            top: `${p.top}%`,
            opacity: p.opacity,
            background: 'rgba(255,255,255,0.5)',
          }}
          animate={{ y: [0, -22, 0], opacity: [p.opacity, p.opacity * 1.8, p.opacity] }}
          transition={{ duration: p.dur, delay: p.delay, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
      <div className="noise" />
      <div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(60% 50% at 50% 0%, rgba(0,212,255,0.06), transparent 70%)' }}
      />
    </div>
  );
}
