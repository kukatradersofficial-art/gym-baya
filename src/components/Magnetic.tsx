import React, {useRef} from 'react';
import {motion, useMotionValue, useSpring} from 'motion/react';

interface MagneticProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}

export function Magnetic({children, className = '', strength = 0.22}: MagneticProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, {stiffness: 260, damping: 18, mass: 0.45});
  const y = useSpring(rawY, {stiffness: 260, damping: 18, mass: 0.45});

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - (rect.top + rect.height / 2);
    rawX.set(Math.max(-10, Math.min(10, relX * strength)));
    rawY.set(Math.max(-7, Math.min(7, relY * strength)));
  };

  const handleMouseLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{x, y}}
      className={`inline-flex will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}
