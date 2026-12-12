import React, {useRef} from 'react';
import {motion, useMotionValue, useSpring} from 'motion/react';

interface MagneticProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}

export function Magnetic({children, className = '', strength = 0.12}: MagneticProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, {stiffness: 160, damping: 24, mass: 0.6});
  const y = useSpring(rawY, {stiffness: 160, damping: 24, mass: 0.6});

  const handleMouseEnter = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const el = containerRef.current;
    if (el) {
      rectRef.current = el.getBoundingClientRect();
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = rectRef.current;
    if (!rect) return;
    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - (rect.top + rect.height / 2);
    rawX.set(Math.max(-5, Math.min(5, relX * strength)));
    rawY.set(Math.max(-3.5, Math.min(3.5, relY * strength)));
  };

  const handleMouseLeave = () => {
    rectRef.current = null;
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      ref={containerRef}
      onMouseEnter={handleMouseEnter}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{x, y}}
      className={`inline-flex ${className}`}
    >
      {children}
    </motion.div>
  );
}
